//! Piano natif à faible latence : les notes du Launchkey partent directement du thread MIDI
//! vers la sortie audio WASAPI (cpal), sans passer par l'interface (WebView).
//! Échantillons Salamander (CC-BY 3.0) décodés au démarrage, silence de début coupé, volume normalisé.
//! Sous Windows, la sortie passe par ASIO quand c'est possible (comme Live), sinon par lowlat.rs (WASAPI) ; cpal sert de secours.
//! Le moteur joue aussi la batterie (pads canal 10, mode batterie) et applique le filtre du bac à sable
//! (gamme verrouillée, accords à une touche) pour que rien ne repasse par l'interface.

use cpal::traits::{DeviceTrait, HostTrait, StreamTrait};
use std::path::Path;
use crate::drums::{DrumVoice, MAX_DRUMS};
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

pub(crate) struct Engine {
    samples: Vec<Sample>,
    voices: Vec<Voice>,
    drums: Vec<DrumVoice>,
    out_sr: f64,
    pedal: bool,
    clock: u64,
    /// Volume général réglé par l'utilisateur (1 = normal).
    master: f32,
    /// Notes réellement jouées pour chaque touche (filtre du bac à sable).
    sounding: Vec<Vec<u8>>,
    noise: u32,
}

pub struct Piano {
    engine: Arc<Mutex<Engine>>,
    pub ready: AtomicBool,
    /// Le thread MIDI joue lui-même les notes du clavier (sinon c'est l'interface qui décide).
    pub direct: AtomicBool,
    pub error: Mutex<Option<String>>,
    /// Filtre du bac à sable : pour chaque note jouée, les notes entendues (vide = ignorée).
    map: Mutex<Option<Arc<Vec<Vec<u8>>>>>,
    /// Mode batterie : les touches du clavier jouent des sons de batterie.
    drum_mode: AtomicBool,
    output: Mutex<Option<String>>,
    /// État de la sortie ASIO : texte si elle joue, « !raison » si elle a été refusée, rien sinon.
    asio: Mutex<Option<String>>,
}

static PIANO: OnceLock<Piano> = OnceLock::new();

pub fn get() -> Option<&'static Piano> {
    PIANO.get()
}

const MAX_VOICES: usize = 48;
/// Gain d'une note à pleine vélocité, une fois les échantillons normalisés.
const VOLUME: f32 = 0.75;
/// Crête visée pour l'échantillon le plus fort après normalisation.
const PEAK: f32 = 0.95;

impl Engine {
    pub(crate) fn set_sample_rate(&mut self, sr: f64) {
        if (sr - self.out_sr).abs() < 0.5 {
            return;
        }
        let k = self.out_sr / sr;
        for v in self.voices.iter_mut() {
            v.step *= k;
        }
        self.drums.clear();
        self.out_sr = sr;
    }

    fn drum(&mut self, note: u8, velocity: u8) {
        if self.drums.len() >= MAX_DRUMS {
            self.drums.remove(0);
        }
        // Un charley fermé coupe le charley ouvert, comme sur une vraie batterie.
        if matches!(note, 42 | 44) {
            self.drums.retain(|d| d.note != 46);
        }
        self.noise = self.noise.wrapping_mul(1664525).wrapping_add(1013904223);
        if let Some(d) = DrumVoice::new(note, velocity, self.out_sr as f32, self.noise | 1) {
            self.drums.push(d);
        }
    }

    /// Touche jouée avec le filtre du bac à sable.
    fn key_on(&mut self, key: u8, velocity: u8, map: Option<&Vec<Vec<u8>>>) {
        let out = match map.and_then(|m| m.get(key as usize)) {
            Some(notes) => notes.clone(),
            None => vec![key],
        };
        let prev = std::mem::take(&mut self.sounding[key as usize & 127]);
        for n in prev {
            self.note_off(n);
        }
        for &n in &out {
            self.note_on(n, velocity);
        }
        self.sounding[key as usize & 127] = out;
    }

    fn key_off(&mut self, key: u8) {
        let notes = std::mem::take(&mut self.sounding[key as usize & 127]);
        if notes.is_empty() {
            self.note_off(key);
        }
        for n in notes {
            self.note_off(n);
        }
    }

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
            gain: vel.powf(1.3) * VOLUME,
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
        self.sounding.iter_mut().for_each(|s| s.clear());
        let rel = fast_release(self.out_sr);
        for v in self.voices.iter_mut() {
            v.held = false;
            v.sustained = false;
            v.release = rel;
        }
    }

    /// Remplit `out` (stéréo entrelacé, ou mono / multicanal : on copie L/R sur les deux premiers canaux).
    pub(crate) fn render(&mut self, out: &mut [f32], channels: usize) {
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
        // Batterie (mono, sur les deux canaux).
        self.drums.retain_mut(|d| {
            for f in 0..frames {
                let Some(x) = d.next() else { return false };
                if channels == 1 {
                    out[f] += x;
                } else {
                    out[f * channels] += x;
                    out[f * channels + 1] += x;
                }
            }
            true
        });
        // Volume, puis limiteur doux : transparent jusqu'à 0,8, arrondi au-delà (jamais plus de 1).
        let m = self.master;
        for x in out.iter_mut() {
            *x = soft_clip(*x * m);
        }
    }
}

fn soft_clip(x: f32) -> f32 {
    let a = x.abs();
    if a <= 0.8 {
        x
    } else {
        x.signum() * (0.8 + 0.2 * ((a - 0.8) / 0.2).tanh())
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
    normalize(&mut out);
    out
}

/// Les échantillons Salamander sont enregistrés bas : un même gain pour tous (l'équilibre entre notes est gardé),
/// de façon que le plus fort atteigne PEAK.
fn normalize(samples: &mut [Sample]) {
    let peak = samples.iter().flat_map(|s| s.data.iter()).fold(0f32, |m, x| m.max(x.abs()));
    if peak > 1e-4 {
        let g = PEAK / peak;
        for s in samples.iter_mut() {
            s.data.iter_mut().for_each(|x| *x *= g);
        }
    }
}

/// Démarre le moteur : sortie audio + chargement des échantillons en arrière-plan.
pub fn init(app: &AppHandle) {
    let engine = Arc::new(Mutex::new(Engine {
        samples: vec![],
        voices: vec![],
        drums: vec![],
        out_sr: 48000.0,
        pedal: false,
        clock: 0,
        master: 1.0,
        sounding: vec![Vec::new(); 128],
        noise: 0x1234_5678,
    }));
    let _ = PIANO.set(Piano {
        engine: engine.clone(),
        ready: AtomicBool::new(false),
        direct: AtomicBool::new(false),
        error: Mutex::new(None),
        map: Mutex::new(None),
        drum_mode: AtomicBool::new(false),
        output: Mutex::new(None),
        asio: Mutex::new(None),
    });
    let dir = app.path().resource_dir().map(|d| d.join("piano")).ok();
    std::thread::spawn(move || {
        let set_err = |e: String| {
            if let Some(p) = get() {
                *p.error.lock().unwrap() = Some(e);
            }
        };
        // Sortie faible latence d'abord (Windows), cpal sinon. Le flux cpal doit rester vivant : on le garde ici.
        let _stream = match start_lowlat(&engine) {
            Ok(()) => None,
            Err(why) => match start_cpal(&engine) {
                Ok(s) => {
                    if let Some(p) = get() {
                        *p.output.lock().unwrap() = Some(format!("WASAPI standard ({why})"));
                    }
                    Some(s)
                }
                Err(e) => return set_err(e),
            },
        };
        #[cfg(windows)]
        if _stream.is_none() {
            spawn_asio_manager(engine.clone());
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
        loop {
            std::thread::park();
        }
    });
}

#[cfg(windows)]
fn start_lowlat(engine: &Arc<Mutex<Engine>>) -> Result<(), String> {
    let (tx, rx) = std::sync::mpsc::channel();
    crate::lowlat::spawn(engine.clone(), tx);
    match rx.recv_timeout(std::time::Duration::from_secs(5)) {
        Ok(Ok(())) => Ok(()),
        Ok(Err(e)) => Err(e),
        Err(_) => Err("pas de réponse de la carte son".into()),
    }
}

#[cfg(not(windows))]
fn start_lowlat(_engine: &Arc<Mutex<Engine>>) -> Result<(), String> {
    Err("hors Windows".into())
}

/// Décrit la sortie faible latence pour les réglages (appelé par lowlat.rs à chaque ouverture).
#[allow(dead_code)]
pub(crate) fn set_output_info(sr: f64, period: u32, raw: bool, exclusive: bool, excl_err: Option<String>) {
    if let Some(p) = get() {
        let ms = format!("{:.1}", period as f64 * 1000.0 / sr).replace('.', ",");
        let text = if exclusive {
            format!("mode exclusif, {period} échantillons, {ms} ms par bloc")
        } else {
            let raw = if raw { ", sans effets Windows" } else { "" };
            let refused = match excl_err {
                Some(e) => format!(" ; mode exclusif refusé : {e}"),
                None => String::new(),
            };
            format!("partagé, {ms} ms par bloc{raw}{refused}")
        };
        *p.output.lock().unwrap() = Some(text);
    }
}

/// Taille de bloc du mode exclusif (128, 256, 512…) : plus petit = plus réactif, plus grand = plus stable.
#[tauri::command]
pub fn piano_set_block(frames: u32) {
    ASIO_BLOCK.store(frames.clamp(32, 2048), Ordering::SeqCst);
    #[cfg(windows)]
    crate::lowlat::set_block(frames);
    #[cfg(not(windows))]
    let _ = frames;
}

/// Mode exclusif : Maestro prend la carte son pour lui seul (plus rapide, mais les autres applis n'ont plus de son).
#[tauri::command]
pub fn piano_set_exclusive(on: bool) {
    #[cfg(windows)]
    crate::lowlat::set_exclusive(on);
    #[cfg(not(windows))]
    let _ = on;
}

fn start_cpal(engine: &Arc<Mutex<Engine>>) -> Result<cpal::Stream, String> {
    let host = cpal::default_host();
    let device = host.default_output_device().ok_or("Aucune sortie audio")?;
    open_stream(&device, engine, 256, None).map(|(s, _, _)| s)
}

/// Remplit un tampon flottant depuis le moteur (un par flux).
struct Filler {
    eng: Arc<Mutex<Engine>>,
    tmp: Vec<f32>,
    channels: usize,
}

impl Filler {
    fn fill(&mut self, n: usize) -> &[f32] {
        self.tmp.resize(n, 0.0);
        match self.eng.lock() {
            Ok(mut e) => e.render(&mut self.tmp, self.channels),
            Err(_) => self.tmp.iter_mut().for_each(|x| *x = 0.0),
        }
        &self.tmp
    }
}

/// Ouvre un flux de sortie cpal (WASAPI ou ASIO) qui lit le moteur. Renvoie le flux, sa fréquence et son bloc.
fn open_stream(
    device: &cpal::Device,
    engine: &Arc<Mutex<Engine>>,
    block: u32,
    lost: Option<Arc<AtomicBool>>,
) -> Result<(cpal::Stream, f64, Option<u32>), String> {
    let config = device.default_output_config().map_err(|e| e.to_string())?;
    let channels = config.channels() as usize;
    let sr = config.sample_rate().0 as f64;
    let mut cfg: cpal::StreamConfig = config.config();
    // Bloc demandé si le pilote l'accepte (sinon on garde le sien).
    let mut fixed = None;
    if let cpal::SupportedBufferSize::Range { min, max } = config.buffer_size() {
        let want = block.clamp(*min, *max);
        cfg.buffer_size = cpal::BufferSize::Fixed(want);
        fixed = Some(want);
    }
    let build = |cfg: &cpal::StreamConfig| -> Result<cpal::Stream, String> {
        let eng = engine.clone();
        let lost = lost.clone();
        let err_fn = move |e| {
            eprintln!("audio : {e}");
            if let Some(l) = &lost {
                l.store(true, Ordering::SeqCst);
            }
        };
        let mut f = Filler { eng, tmp: Vec::new(), channels };
        match config.sample_format() {
            cpal::SampleFormat::F32 => device.build_output_stream(
                cfg,
                move |data: &mut [f32], _| {
                    let n = data.len();
                    data.copy_from_slice(f.fill(n));
                },
                err_fn,
                None,
            ),
            cpal::SampleFormat::I16 => device.build_output_stream(
                cfg,
                move |data: &mut [i16], _| {
                    let n = data.len();
                    for (o, x) in data.iter_mut().zip(f.fill(n)) {
                        *o = (x.clamp(-1.0, 1.0) * i16::MAX as f32) as i16;
                    }
                },
                err_fn,
                None,
            ),
            cpal::SampleFormat::I32 => device.build_output_stream(
                cfg,
                move |data: &mut [i32], _| {
                    let n = data.len();
                    for (o, x) in data.iter_mut().zip(f.fill(n)) {
                        *o = (x.clamp(-1.0, 1.0) as f64 * i32::MAX as f64) as i32;
                    }
                },
                err_fn,
                None,
            ),
            f => return Err(format!("Format audio non géré : {f:?}")),
        }
        .map_err(|e| e.to_string())
    };
    let (stream, fixed) = match build(&cfg) {
        Ok(s) => (s, fixed),
        Err(_) => {
            let mut c2 = cfg.clone();
            c2.buffer_size = cpal::BufferSize::Default;
            (build(&c2)?, None)
        }
    };
    if let Ok(mut e) = engine.lock() {
        e.set_sample_rate(sr);
    }
    stream.play().map_err(|e| e.to_string())?;
    Ok((stream, sr, fixed))
}

// ---------------------------------------------------------------------------
// ASIO : sortie directe vers la carte son, comme Live. Le pilote ASIO (Focusrite…) n'accepte souvent qu'un
// programme à la fois : Maestro ne le prend que si sa fenêtre est au premier plan et que Live est fermé.
// Le reste du temps, la sortie Windows (lowlat.rs) joue. YouTube & co passent par Windows et gardent le son.
// ---------------------------------------------------------------------------

/// L'interface veut l'ASIO (option cochée et fenêtre au premier plan).
static ASIO_WANTED: AtomicBool = AtomicBool::new(false);
static ASIO_BLOCK: std::sync::atomic::AtomicU32 = std::sync::atomic::AtomicU32::new(256);

#[tauri::command]
pub fn piano_set_asio(on: bool) {
    ASIO_WANTED.store(on, Ordering::SeqCst);
}

#[cfg(windows)]
fn asio_device() -> Result<(cpal::Device, String), String> {
    let host = cpal::host_from_id(cpal::HostId::Asio).map_err(|e| format!("ASIO indisponible : {e}"))?;
    let devices: Vec<cpal::Device> = host.output_devices().map_err(|e| e.to_string())?.collect();
    // Les pilotes ASIO « génériques » (ASIO4ALL, FL Studio…) passent eux-mêmes par Windows : on préfère celui de la carte.
    let generic = |n: &str| {
        let n = n.to_lowercase();
        ["asio4all", "fl studio", "generic", "realtek"].iter().any(|g| n.contains(g))
    };
    let mut best: Option<(cpal::Device, String)> = None;
    for d in devices {
        let name = d.name().unwrap_or_default();
        if best.is_none() || (best.as_ref().map(|(_, n)| generic(n)).unwrap_or(false) && !generic(&name)) {
            best = Some((d, name));
        }
    }
    best.ok_or_else(|| "aucun pilote ASIO installé".into())
}

/// Surveille les conditions et bascule entre ASIO et la sortie Windows.
#[cfg(windows)]
fn spawn_asio_manager(engine: Arc<Mutex<Engine>>) {
    std::thread::spawn(move || {
        let mut current: Option<(cpal::Stream, u32)> = None;
        let lost = Arc::new(AtomicBool::new(false));
        let mut retry_at = std::time::Instant::now();
        loop {
            let want = ASIO_WANTED.load(Ordering::SeqCst) && !crate::live::LIVE_RUNNING.load(Ordering::SeqCst);
            let block = ASIO_BLOCK.load(Ordering::SeqCst);
            let broken = lost.swap(false, Ordering::SeqCst);
            if current.is_some() && (!want || broken || current.as_ref().map(|c| c.1) != Some(block)) {
                current = None; // libère le pilote ASIO
                crate::lowlat::set_paused(false);
                set_asio_info(None);
                if broken {
                    retry_at = std::time::Instant::now() + std::time::Duration::from_secs(3);
                }
            }
            if want && current.is_none() && std::time::Instant::now() >= retry_at {
                // La sortie Windows se tait d'abord : les deux ne doivent pas lire le moteur en même temps.
                crate::lowlat::set_paused(true);
                std::thread::sleep(std::time::Duration::from_millis(40));
                match asio_device().and_then(|(d, name)| open_stream(&d, &engine, block, Some(lost.clone())).map(|r| (r, name))) {
                    Ok(((stream, sr, fixed), name)) => {
                        let frames = fixed.unwrap_or(block);
                        let ms = format!("{:.1}", frames as f64 * 1000.0 / sr).replace('.', ",");
                        set_asio_info(Some(format!("ASIO ({name}), {frames} échantillons, {ms} ms par bloc")));
                        current = Some((stream, block));
                    }
                    Err(e) => {
                        crate::lowlat::set_paused(false);
                        set_asio_info(Some(format!("!{e}")));
                        retry_at = std::time::Instant::now() + std::time::Duration::from_secs(5);
                    }
                }
            }
            std::thread::sleep(std::time::Duration::from_millis(100));
        }
    });
}

#[cfg(windows)]
fn set_asio_info(text: Option<String>) {
    if let Some(p) = get() {
        *p.asio.lock().unwrap() = text;
    }
}

/// Son de batterie visé par une touche en mode batterie (comme drumNoteOf dans drums.ts) :
/// touches blanches = kick, caisse claire, charley fermé, ouvert, clap, tom bas, tom aigu ; Do aigu = crash.
fn key_drum(note: u8) -> Option<u8> {
    const KEY_DRUMS: [u8; 7] = [36, 38, 42, 46, 39, 45, 48];
    const WHITE: [u8; 7] = [0, 2, 4, 5, 7, 9, 11];
    if note % 12 == 0 && note >= 72 {
        return Some(49);
    }
    WHITE.iter().position(|&w| w == note % 12).map(|i| KEY_DRUMS[i])
}

/// Appelé depuis le thread MIDI (aucun aller-retour par l'interface).
pub fn handle_midi(bytes: &[u8]) {
    let Some(p) = get() else { return };
    if !p.direct.load(Ordering::Relaxed) || !p.ready.load(Ordering::Relaxed) || bytes.len() < 3 {
        return;
    }
    let status = bytes[0] & 0xF0;
    let on = status == 0x90 && bytes[2] > 0;
    // Pads (canal 10) : batterie. Mode batterie : toutes les touches jouent la batterie.
    if bytes[0] & 0x0F == 9 || (p.drum_mode.load(Ordering::Relaxed) && matches!(status, 0x80 | 0x90)) {
        let drum = if bytes[0] & 0x0F == 9 { Some(bytes[1]) } else { key_drum(bytes[1]) };
        if let (true, Some(d)) = (on, drum) {
            if let Ok(mut e) = p.engine.lock() {
                e.drum(d, bytes[2]);
            }
        }
        return;
    }
    let map = p.map.lock().ok().and_then(|m| m.clone());
    let Ok(mut e) = p.engine.lock() else { return };
    match status {
        0x90 if on => e.key_on(bytes[1], bytes[2], map.as_deref()),
        0x80 | 0x90 => e.key_off(bytes[1]),
        _ => {
            drop(e);
            p.apply(bytes);
        }
    }
}

impl Piano {
    /// Messages déjà prêts (notes entendues) : piano, ou batterie sur le canal 10.
    fn apply(&self, bytes: &[u8]) {
        if bytes.len() < 3 {
            return;
        }
        let Ok(mut e) = self.engine.lock() else { return };
        if bytes[0] & 0x0F == 9 {
            if bytes[0] & 0xF0 == 0x90 && bytes[2] > 0 {
                e.drum(bytes[1], bytes[2]);
            }
            return;
        }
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
    output: Option<String>,
}

#[tauri::command]
pub fn piano_status() -> PianoStatus {
    match get() {
        Some(p) => PianoStatus {
            ready: p.ready.load(Ordering::SeqCst),
            error: p.error.lock().unwrap().clone(),
            output: {
                let base = p.output.lock().unwrap().clone();
                match p.asio.lock().unwrap().clone() {
                    Some(a) if !a.starts_with('!') => Some(a),
                    Some(a) => Some(format!("{} ; ASIO refusé : {}", base.unwrap_or_default(), &a[1..])),
                    None => base,
                }
            },
        },
        None => PianoStatus { ready: false, error: Some("non démarré".into()), output: None },
    }
}

/// L'interface dit si le thread MIDI doit jouer lui-même les notes du clavier.
#[tauri::command]
pub fn piano_set_direct(on: bool) {
    if let Some(p) = get() {
        p.direct.store(on, Ordering::SeqCst);
    }
}

/// Filtre du bac à sable : 128 listes (notes entendues pour chaque note jouée), ou rien pour le couper.
#[tauri::command]
pub fn piano_set_map(map: Option<Vec<Vec<u8>>>) {
    if let Some(p) = get() {
        *p.map.lock().unwrap() = map.filter(|m| m.len() == 128).map(Arc::new);
        if let Ok(mut e) = p.engine.lock() {
            e.all_off();
        }
    }
}

/// Mode batterie : les touches du clavier jouent la batterie.
#[tauri::command]
pub fn piano_set_drum_mode(on: bool) {
    if let Some(p) = get() {
        p.drum_mode.store(on, Ordering::SeqCst);
    }
}

/// Volume général du moteur rapide (0 à 2, 1 = normal).
#[tauri::command]
pub fn piano_set_volume(volume: f32) {
    if let Some(p) = get() {
        if let Ok(mut e) = p.engine.lock() {
            e.master = volume.clamp(0.0, 2.0);
        }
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
    #[test]
    fn batterie_au_clavier() {
        assert_eq!(key_drum(60), Some(36));
        assert_eq!(key_drum(62), Some(38));
        assert_eq!(key_drum(61), None);
        assert_eq!(key_drum(72), Some(49));
        assert_eq!(key_drum(71), Some(48));
    }
    #[test]
    fn limiteur() {
        assert_eq!(soft_clip(0.5), 0.5);
        assert!(soft_clip(3.0) <= 1.0 && soft_clip(3.0) > 0.99);
        assert!(soft_clip(-3.0) >= -1.0);
    }
}
