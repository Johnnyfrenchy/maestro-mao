//! Piano natif à faible latence : les notes du Launchkey partent directement du thread MIDI
//! vers la sortie audio WASAPI (cpal), sans passer par l'interface (WebView).
//! Échantillons Salamander (CC-BY 3.0) décodés au démarrage, silence de début coupé.

use cpal::traits::{DeviceTrait, HostTrait, StreamTrait};
use std::path::Path;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex, OnceLock};
use tauri::{AppHandle, Manager};

/// Un échantillon stéréo entrelacé, à sa fréquence d'origine.
struct Sample {
    midi: u8,
    sr: f64,
    data: Vec<f32>, // L, R, L, R…
}

struct Voice {
    note: u8,
    sample: usize,
    pos: f64,
    step: f64,
    gain: f32,
    held: bool,
    sustained: bool,
    release: f32, // multiplicateur par échantillon une fois relâchée
    env: f32,
    age: u64,
}

struct Engine {
    samples: Vec<Sample>,
    voices: Vec<Voice>,
    out_sr: f64,
    pedal: bool,
    clock: u64,
}

pub struct Piano {
    engine: Arc<Mutex<Engine>>,
    pub ready: AtomicBool,
    /// Le thread MIDI joue lui-même les notes du clavier (sinon c'est l'interface qui décide).
    pub direct: AtomicBool,
    pub error: Mutex<Option<String>>,
}

static PIANO: OnceLock<Piano> = OnceLock::new();

pub fn get() -> Option<&'static Piano> {
    PIANO.get()
}

const MAX_VOICES: usize = 48;
const VOLUME: f32 = 0.55;

impl Engine {
    fn note_on(&mut self, note: u8, velocity: u8) {
        if self.samples.is_empty() {
            return;
        }
        // Rejouer la même touche : on éteint vite l'ancienne voix.
        for v in self.voices.iter_mut().filter(|v| v.note == note && v.held) {
            v.held = false;
            v.sustained = false;
            v.release = fast_release(self.out_sr);
        }
        let (idx, s) = self
            .samples
            .iter()
            .enumerate()
            .min_by_key(|(_, s)| (s.midi as i32 - note as i32).abs())
            .unwrap();
        let ratio = 2f64.powf((note as f64 - s.midi as f64) / 12.0);
        let vel = velocity.max(1) as f32 / 127.0;
        if self.voices.len() >= MAX_VOICES {
            // Vole la voix la plus ancienne.
            if let Some(i) = self.voices.iter().enumerate().min_by_key(|(_, v)| v.age).map(|(i, _)| i) {
                self.voices.swap_remove(i);
            }
        }
        self.clock += 1;
        self.voices.push(Voice {
            note,
            sample: idx,
            pos: 0.0,
            step: ratio * s.sr / self.out_sr,
            gain: vel.powf(1.6) * VOLUME,
            held: true,
            sustained: false,
            release: 1.0,
            env: 1.0,
            age: self.clock,
        });
    }

    fn note_off(&mut self, note: u8) {
        let pedal = self.pedal;
        let rel = release_for(self.out_sr, 0.35);
        for v in self.voices.iter_mut().filter(|v| v.note == note && v.held) {
            v.held = false;
            if pedal {
                v.sustained = true;
            } else {
                v.release = rel;
            }
        }
    }

    fn set_pedal(&mut self, down: bool) {
        self.pedal = down;
        if !down {
            let rel = release_for(self.out_sr, 0.35);
            for v in self.voices.iter_mut().filter(|v| v.sustained) {
                v.sustained = false;
                v.release = rel;
            }
        }
    }

    fn all_off(&mut self) {
        let rel = fast_release(self.out_sr);
        for v in self.voices.iter_mut() {
            v.held = false;
            v.sustained = false;
            v.release = rel;
        }
    }

    /// Remplit `out` (stéréo entrelacé, ou mono / multicanal : on copie L/R sur les deux premiers canaux).
    fn render(&mut self, out: &mut [f32], channels: usize) {
        out.iter_mut().for_each(|x| *x = 0.0);
        let frames = out.len() / channels;
        let samples = &self.samples;
        self.voices.retain_mut(|v| {
            let s = &samples[v.sample];
            let len = s.data.len() / 2;
            for f in 0..frames {
                let i = v.pos as usize;
                if i + 1 >= len || v.env < 0.0005 {
                    return false;
                }
                let frac = (v.pos - i as f64) as f32;
                let l = s.data[2 * i] + (s.data[2 * i + 2] - s.data[2 * i]) * frac;
                let r = s.data[2 * i + 1] + (s.data[2 * i + 3] - s.data[2 * i + 1]) * frac;
                let g = v.gain * v.env;
                if channels == 1 {
                    out[f] += (l + r) * 0.5 * g;
                } else {
                    out[f * channels] += l * g;
                    out[f * channels + 1] += r * g;
                }
                v.env *= v.release;
                v.pos += v.step;
            }
            true
        });
        // Limiteur doux pour éviter la saturation quand on joue fort.
        for x in out.iter_mut() {
            *x = x.tanh();
        }
    }
}

fn release_for(sr: f64, seconds: f64) -> f32 {
    // Décroissance exponentielle : -60 dB en `seconds`.
    (0.001f64.powf(1.0 / (seconds * sr))) as f32
}
fn fast_release(sr: f64) -> f32 {
    release_for(sr, 0.06)
}

fn decode_mp3(path: &Path) -> Result<(Vec<f32>, f64), String> {
    use symphonia::core::audio::SampleBuffer;
    use symphonia::core::codecs::DecoderOptions;
    use symphonia::core::errors::Error;
    use symphonia::core::formats::FormatOptions;
    use symphonia::core::io::MediaSourceStream;
    use symphonia::core::meta::MetadataOptions;
    use symphonia::core::probe::Hint;

    let file = std::fs::File::open(path).map_err(|e| e.to_string())?;
    let mss = MediaSourceStream::new(Box::new(file), Default::default());
    let mut hint = Hint::new();
    hint.with_extension("mp3");
    let probed = symphonia::default::get_probe()
        .format(&hint, mss, &FormatOptions::default(), &MetadataOptions::default())
        .map_err(|e| e.to_string())?;
    let mut format = probed.format;
    let track = format.default_track().ok_or("piste audio absente")?;
    let id = track.id;
    let sr = track.codec_params.sample_rate.unwrap_or(44100) as f64;
    let mut dec = symphonia::default::get_codecs()
        .make(&track.codec_params, &DecoderOptions::default())
        .map_err(|e| e.to_string())?;
    let mut out = Vec::new();
    loop {
        let packet = match format.next_packet() {
            Ok(p) => p,
            Err(_) => break,
        };
        if packet.track_id() != id {
            continue;
        }
        match dec.decode(&packet) {
            Ok(buf) => {
                let spec = *buf.spec();
                let ch = spec.channels.count();
                let mut sb = SampleBuffer::<f32>::new(buf.capacity() as u64, spec);
                sb.copy_interleaved_ref(buf);
                let s = sb.samples();
                if ch == 1 {
                    for x in s {
                        out.push(*x);
                        out.push(*x);
                    }
                } else {
                    for fr in s.chunks(ch) {
                        out.push(fr[0]);
                        out.push(fr[1]);
                    }
                }
            }
            Err(Error::DecodeError(_)) => continue,
            Err(e) => return Err(e.to_string()),
        }
    }
    Ok((out, sr))
}

/// Coupe le silence du début (seuil 1 % du pic), en gardant 1 ms avant l'attaque.
fn trim_start(data: Vec<f32>, sr: f64) -> Vec<f32> {
    let peak = data.iter().fold(0f32, |m, x| m.max(x.abs()));
    let th = peak * 0.01;
    let first = data.iter().position(|x| x.abs() >= th).unwrap_or(0) / 2;
    let start = first.saturating_sub((sr * 0.001) as usize);
    data[start * 2..].to_vec()
}

fn note_from_name(name: &str) -> Option<u8> {
    // "C4", "Ds4", "Fs5", "A0"
    let (letter, rest) = name.split_at(1);
    let (sharp, oct) = if let Some(r) = rest.strip_prefix('s') { (1, r) } else { (0, rest) };
    let base = match letter {
        "C" => 0,
        "D" => 2,
        "E" => 4,
        "F" => 5,
        "G" => 7,
        "A" => 9,
        "B" => 11,
        _ => return None,
    };
    let o: i32 = oct.parse().ok()?;
    u8::try_from((o + 1) * 12 + base + sharp).ok()
}

fn load_samples(dir: &Path) -> Vec<Sample> {
    let mut out = Vec::new();
    if let Ok(rd) = std::fs::read_dir(dir) {
        for e in rd.flatten() {
            let p = e.path();
            if p.extension().and_then(|x| x.to_str()) != Some("mp3") {
                continue;
            }
            let Some(midi) = p.file_stem().and_then(|s| s.to_str()).and_then(note_from_name) else { continue };
            if let Ok((data, sr)) = decode_mp3(&p) {
                out.push(Sample { midi, sr, data: trim_start(data, sr) });
            }
        }
    }
    out.sort_by_key(|s| s.midi);
    out
}

/// Démarre le moteur : sortie audio + chargement des échantillons en arrière-plan.
pub fn init(app: &AppHandle) {
    let engine = Arc::new(Mutex::new(Engine { samples: vec![], voices: vec![], out_sr: 48000.0, pedal: false, clock: 0 }));
    let _ = PIANO.set(Piano {
        engine: engine.clone(),
        ready: AtomicBool::new(false),
        direct: AtomicBool::new(false),
        error: Mutex::new(None),
    });
    let dir = app.path().resource_dir().map(|d| d.join("piano")).ok();
    std::thread::spawn(move || {
        let set_err = |e: String| {
            if let Some(p) = get() {
                *p.error.lock().unwrap() = Some(e);
            }
        };
        let host = cpal::default_host();
        let Some(device) = host.default_output_device() else { return set_err("Aucune sortie audio".into()) };
        let config = match device.default_output_config() {
            Ok(c) => c,
            Err(e) => return set_err(e.to_string()),
        };
        let channels = config.channels() as usize;
        engine.lock().unwrap().out_sr = config.sample_rate().0 as f64;
        let mut cfg: cpal::StreamConfig = config.config();
        // Petit tampon si le pilote l'accepte (sinon on garde celui de Windows).
        if let cpal::SupportedBufferSize::Range { min, max } = config.buffer_size() {
            let want = 256u32.clamp(*min, *max);
            cfg.buffer_size = cpal::BufferSize::Fixed(want);
        }
        let build = |cfg: &cpal::StreamConfig| -> Result<cpal::Stream, String> {
            let eng = engine.clone();
            let err_fn = |e| eprintln!("audio : {e}");
            match config.sample_format() {
                cpal::SampleFormat::F32 => device.build_output_stream(
                    cfg,
                    move |data: &mut [f32], _| {
                        if let Ok(mut e) = eng.lock() {
                            e.render(data, channels)
                        } else {
                            data.iter_mut().for_each(|x| *x = 0.0)
                        }
                    },
                    err_fn,
                    None,
                ),
                cpal::SampleFormat::I16 => {
                    let mut tmp: Vec<f32> = Vec::new();
                    device.build_output_stream(
                        cfg,
                        move |data: &mut [i16], _| {
                            tmp.resize(data.len(), 0.0);
                            if let Ok(mut e) = eng.lock() {
                                e.render(&mut tmp, channels)
                            }
                            for (o, x) in data.iter_mut().zip(tmp.iter()) {
                                *o = (x.clamp(-1.0, 1.0) * i16::MAX as f32) as i16;
                            }
                        },
                        err_fn,
                        None,
                    )
                }
                f => return Err(format!("Format audio non géré : {f:?}")),
            }
            .map_err(|e| e.to_string())
        };
        let stream = match build(&cfg).or_else(|_| {
            let mut c2 = cfg.clone();
            c2.buffer_size = cpal::BufferSize::Default;
            build(&c2)
        }) {
            Ok(s) => s,
            Err(e) => return set_err(e),
        };
        if let Err(e) = stream.play() {
            return set_err(e.to_string());
        }
        if let Some(d) = dir {
            let samples = load_samples(&d);
            if samples.is_empty() {
                return set_err("Échantillons de piano introuvables".into());
            }
            engine.lock().unwrap().samples = samples;
            if let Some(p) = get() {
                p.ready.store(true, Ordering::SeqCst);
            }
        }
        // Le flux doit rester vivant : ce thread garde la main.
        loop {
            std::thread::park();
        }
    });
}

/// Appelé depuis le thread MIDI (aucun aller-retour par l'interface).
pub fn handle_midi(bytes: &[u8]) {
    let Some(p) = get() else { return };
    if !p.direct.load(Ordering::Relaxed) || !p.ready.load(Ordering::Relaxed) {
        return;
    }
    p.apply(bytes);
}

impl Piano {
    fn apply(&self, bytes: &[u8]) {
        if bytes.len() < 3 {
            return;
        }
        // Canal 10 (pads de batterie) : pas de piano.
        if bytes[0] & 0x0F == 9 {
            return;
        }
        let Ok(mut e) = self.engine.lock() else { return };
        match bytes[0] & 0xF0 {
            0x90 if bytes[2] > 0 => e.note_on(bytes[1], bytes[2]),
            0x80 | 0x90 => e.note_off(bytes[1]),
            0xB0 if bytes[1] == 64 => e.set_pedal(bytes[2] >= 64),
            0xB0 if bytes[1] == 123 || bytes[1] == 120 => e.all_off(),
            _ => {}
        }
    }
}

#[derive(serde::Serialize)]
pub struct PianoStatus {
    ready: bool,
    error: Option<String>,
}

#[tauri::command]
pub fn piano_status() -> PianoStatus {
    match get() {
        Some(p) => PianoStatus { ready: p.ready.load(Ordering::SeqCst), error: p.error.lock().unwrap().clone() },
        None => PianoStatus { ready: false, error: Some("non démarré".into()) },
    }
}

/// L'interface dit si le thread MIDI doit jouer lui-même les notes du clavier.
#[tauri::command]
pub fn piano_set_direct(on: bool) {
    if let Some(p) = get() {
        p.direct.store(on, Ordering::SeqCst);
    }
}

/// Notes envoyées par l'interface (clavier à l'écran, bac à sable…) : [statut, note, vélocité].
#[tauri::command]
pub fn piano_play(messages: Vec<Vec<u8>>) {
    if let Some(p) = get() {
        for m in messages {
            p.apply(&m);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn noms() {
        assert_eq!(note_from_name("C4"), Some(60));
        assert_eq!(note_from_name("Ds4"), Some(63));
        assert_eq!(note_from_name("A0"), Some(21));
        assert_eq!(note_from_name("C8"), Some(108));
    }
}
