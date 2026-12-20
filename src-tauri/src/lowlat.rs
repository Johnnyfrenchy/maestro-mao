//! Sortie audio Windows à très faible latence (WASAPI partagé, IAudioClient3).
//!
//! cpal remplit tout le tampon de Windows (souvent 10 à 20 ms) à chaque réveil, ce qui ajoute
//! autant de retard. Ici on demande la plus petite période que le pilote accepte (souvent 128 ou
//! 144 échantillons, ~3 ms), on ne garde que deux périodes d'avance, on passe en mode « Raw »
//! (sans les effets audio de Windows) et le fil tourne en priorité « Pro Audio ».
//! Par défaut en mode partagé : Live et les autres applis continuent d'avoir le son.
//! Option « mode exclusif » : Maestro prend la carte son pour lui seul (comme Live en ASIO), sans
//! passer par le mixeur de Windows ; si elle est occupée, retour au mode partagé.
//! En cas d'échec, piano.rs revient à cpal.

use crate::piano::Engine;
use std::sync::atomic::{AtomicBool, AtomicU32, Ordering};
use std::sync::mpsc::Sender;
use std::sync::{Arc, Mutex};
use windows::core::{w, Interface, GUID};
use windows::Win32::Foundation::{CloseHandle, WAIT_OBJECT_0};
use windows::Win32::Media::Audio::{
    eConsole, eRender, AudioCategory_Media, AudioClientProperties, IAudioClient, IAudioClient3, IAudioRenderClient,
    IMMDevice, IMMDeviceEnumerator, MMDeviceEnumerator, AUDCLNT_E_BUFFER_SIZE_NOT_ALIGNED, AUDCLNT_SHAREMODE_EXCLUSIVE,
    AUDCLNT_STREAMFLAGS_EVENTCALLBACK, AUDCLNT_STREAMOPTIONS_NONE, AUDCLNT_STREAMOPTIONS_RAW, WAVEFORMATEX,
    WAVEFORMATEXTENSIBLE, WAVEFORMATEXTENSIBLE_0,
};
use windows::Win32::Media::KernelStreaming::{KSDATAFORMAT_SUBTYPE_PCM, SPEAKER_FRONT_LEFT, SPEAKER_FRONT_RIGHT, WAVE_FORMAT_EXTENSIBLE};
use windows::Win32::Media::Multimedia::{KSDATAFORMAT_SUBTYPE_IEEE_FLOAT, WAVE_FORMAT_IEEE_FLOAT};
use windows::Win32::System::Com::{CoCreateInstance, CoInitializeEx, CoTaskMemFree, CLSCTX_ALL, COINIT_MULTITHREADED};
use windows::Win32::System::Threading::{AvSetMmThreadCharacteristicsW, CreateEventW, WaitForSingleObject};

/// Mode exclusif demandé par l'interface (lu à chaque ouverture ; un changement rouvre la sortie).
static WANT_EXCLUSIVE: AtomicBool = AtomicBool::new(false);

pub fn set_exclusive(on: bool) {
    WANT_EXCLUSIVE.store(on, Ordering::SeqCst);
}

/// Mise en pause pendant que la sortie ASIO joue (les deux ne doivent pas lire le moteur en même temps).
static PAUSED: AtomicBool = AtomicBool::new(false);

pub fn set_paused(on: bool) {
    PAUSED.store(on, Ordering::SeqCst);
}

/// Taille de bloc visée en mode exclusif (échantillons), comme la « taille du tampon » de Live.
/// La période minimale du pilote est souvent trop courte pour tenir sans craquements.
static BLOCK: AtomicU32 = AtomicU32::new(256);

pub fn set_block(frames: u32) {
    BLOCK.store(frames.clamp(64, 2048), Ordering::SeqCst);
}

#[derive(Clone, Copy, PartialEq)]
enum Fmt {
    F32,
    I16,
    I24,
    I32,
}

impl Fmt {
    fn bytes(self) -> usize {
        match self {
            Fmt::F32 | Fmt::I32 => 4,
            Fmt::I24 => 3,
            Fmt::I16 => 2,
        }
    }
}

struct Client {
    client: IAudioClient,
    render: IAudioRenderClient,
    channels: usize,
    fmt: Fmt,
    sample_rate: u32,
    period: u32,
    buffer: u32,
    raw: bool,
    exclusive: bool,
}

/// Lance la sortie dans un fil dédié. Envoie `Ok(())` ou `Err` sur `tx`, puis joue sans fin.
pub fn spawn(engine: Arc<Mutex<Engine>>, tx: Sender<Result<(), String>>) {
    std::thread::Builder::new()
        .name("maestro-audio".into())
        .spawn(move || unsafe { run(engine, tx) })
        .ok();
}

fn err(w: &'static str) -> impl Fn(windows::core::Error) -> String {
    move |err: windows::core::Error| format!("{w} : {err}")
}

unsafe fn default_device() -> Result<IMMDevice, String> {
    let enumerator: IMMDeviceEnumerator = CoCreateInstance(&MMDeviceEnumerator, None, CLSCTX_ALL).map_err(err("énumérateur"))?;
    enumerator.GetDefaultAudioEndpoint(eRender, eConsole).map_err(err("sortie par défaut"))
}

/// Mode exclusif : la carte son pour Maestro seul, à sa plus petite période.
unsafe fn open_exclusive() -> Result<Client, String> {
    let e = err;
    let device = default_device()?;
    let probe: IAudioClient = device.Activate(CLSCTX_ALL, None).map_err(e("IAudioClient"))?;
    let mix = probe.GetMixFormat().map_err(e("format"))?;
    let (sr, channels) = ((*mix).nSamplesPerSec, (*mix).nChannels.max(1));
    let mask = if (*mix).wFormatTag as u32 == WAVE_FORMAT_EXTENSIBLE {
        (*(mix as *const WAVEFORMATEXTENSIBLE)).dwChannelMask
    } else {
        SPEAKER_FRONT_LEFT | SPEAKER_FRONT_RIGHT
    };
    CoTaskMemFree(Some(mix as *const _));
    // Formats essayés, du plus simple au plus courant sur les cartes son USB.
    let candidates = [
        (Fmt::F32, 32u16, 32u16, KSDATAFORMAT_SUBTYPE_IEEE_FLOAT),
        (Fmt::I32, 32, 32, KSDATAFORMAT_SUBTYPE_PCM),
        (Fmt::I32, 32, 24, KSDATAFORMAT_SUBTYPE_PCM),
        (Fmt::I24, 24, 24, KSDATAFORMAT_SUBTYPE_PCM),
        (Fmt::I16, 16, 16, KSDATAFORMAT_SUBTYPE_PCM),
    ];
    let mut chosen = None;
    for (fmt, bits, valid, sub) in candidates {
        let block = channels * bits / 8;
        let wf = WAVEFORMATEXTENSIBLE {
            Format: WAVEFORMATEX {
                wFormatTag: WAVE_FORMAT_EXTENSIBLE as u16,
                nChannels: channels,
                nSamplesPerSec: sr,
                nAvgBytesPerSec: sr * block as u32,
                nBlockAlign: block,
                wBitsPerSample: bits,
                cbSize: (std::mem::size_of::<WAVEFORMATEXTENSIBLE>() - std::mem::size_of::<WAVEFORMATEX>()) as u16,
            },
            Samples: WAVEFORMATEXTENSIBLE_0 { wValidBitsPerSample: valid },
            dwChannelMask: mask,
            SubFormat: sub,
        };
        if probe.IsFormatSupported(AUDCLNT_SHAREMODE_EXCLUSIVE, &wf.Format, None).is_ok() {
            chosen = Some((fmt, wf));
            break;
        }
    }
    let (fmt, wf) = chosen.ok_or("aucun format accepté en mode exclusif")?;
    let (mut def, mut min) = (0i64, 0i64);
    probe.GetDevicePeriod(Some(&mut def), Some(&mut min)).map_err(e("période"))?;
    drop(probe);
    // Période demandée : la taille de bloc choisie, jamais sous le minimum du pilote.
    let block = BLOCK.load(Ordering::SeqCst);
    let wanted = ((block as f64 * 10_000_000.0 / sr as f64) as i64).max(min);
    let init = |period: i64| -> Result<IAudioClient, windows::core::Error> {
        let c: IAudioClient = device.Activate(CLSCTX_ALL, None)?;
        c.Initialize(AUDCLNT_SHAREMODE_EXCLUSIVE, AUDCLNT_STREAMFLAGS_EVENTCALLBACK, period, period, &wf.Format, None)?;
        Ok(c)
    };
    let client = match init(wanted) {
        Ok(c) => c,
        Err(x) if x.code() == AUDCLNT_E_BUFFER_SIZE_NOT_ALIGNED => {
            // Le pilote veut une taille alignée : on reprend celle qu'il propose.
            let c: IAudioClient = device.Activate(CLSCTX_ALL, None).map_err(e("IAudioClient"))?;
            let _ = c.Initialize(AUDCLNT_SHAREMODE_EXCLUSIVE, AUDCLNT_STREAMFLAGS_EVENTCALLBACK, wanted, wanted, &wf.Format, None);
            let frames = c.GetBufferSize().map_err(e("tampon"))?;
            drop(c);
            let period = (10_000_000.0 * frames as f64 / sr as f64 + 0.5) as i64;
            init(period).map_err(e("carte son occupée ou refusée"))?
        }
        Err(x) => return Err(e("carte son occupée ou refusée")(x)),
    };
    let buffer = client.GetBufferSize().map_err(e("tampon"))?;
    let render: IAudioRenderClient = client.GetService().map_err(e("rendu"))?;
    Ok(Client { client, render, channels: channels as usize, fmt, sample_rate: sr, period: buffer, buffer, raw: true, exclusive: true })
}

unsafe fn open(raw: bool) -> Result<Client, String> {
    let e = err;
    let device = default_device()?;
    let client: IAudioClient3 = device.Activate(CLSCTX_ALL, None).map_err(e("IAudioClient3"))?;
    let props = AudioClientProperties {
        cbSize: std::mem::size_of::<AudioClientProperties>() as u32,
        bIsOffload: false.into(),
        eCategory: AudioCategory_Media,
        Options: if raw { AUDCLNT_STREAMOPTIONS_RAW } else { AUDCLNT_STREAMOPTIONS_NONE },
    };
    client.SetClientProperties(&props).map_err(e("propriétés"))?;
    let pfmt: *mut WAVEFORMATEX = client.GetMixFormat().map_err(e("format"))?;
    let result = (|| {
        let f = &*pfmt;
        let tag = f.wFormatTag as u32;
        let float = tag == WAVE_FORMAT_IEEE_FLOAT
            || (tag == WAVE_FORMAT_EXTENSIBLE && {
                let ext = &*(pfmt as *const WAVEFORMATEXTENSIBLE);
                let sub: GUID = ext.SubFormat;
                sub == KSDATAFORMAT_SUBTYPE_IEEE_FLOAT
            });
        let fmt = match (float, f.wBitsPerSample) {
            (true, 32) => Fmt::F32,
            (false, 16) => Fmt::I16,
            (_, b) => return Err(format!("format de sortie non géré ({b} bits)")),
        };
        let (mut def, mut fund, mut min, mut max) = (0u32, 0u32, 0u32, 0u32);
        client.GetSharedModeEnginePeriod(pfmt, &mut def, &mut fund, &mut min, &mut max).map_err(e("période"))?;
        let period = min.max(1);
        client
            .InitializeSharedAudioStream(AUDCLNT_STREAMFLAGS_EVENTCALLBACK, period, pfmt, None)
            .map_err(e("initialisation"))?;
        let buffer = client.GetBufferSize().map_err(e("tampon"))?;
        let render: IAudioRenderClient = client.GetService().map_err(e("rendu"))?;
        Ok(Client {
            client: client.cast::<IAudioClient>().map_err(e("IAudioClient"))?,
            render,
            channels: f.nChannels.max(1) as usize,
            fmt,
            sample_rate: f.nSamplesPerSec,
            period,
            buffer,
            raw,
            exclusive: false,
        })
    })();
    CoTaskMemFree(Some(pfmt as *const _));
    result
}

unsafe fn run(engine: Arc<Mutex<Engine>>, tx: Sender<Result<(), String>>) {
    let _ = CoInitializeEx(None, COINIT_MULTITHREADED);
    // Priorité temps réel du planificateur multimédia de Windows.
    let mut task = 0u32;
    let _ = AvSetMmThreadCharacteristicsW(w!("Pro Audio"), &mut task);
    let mut tx = Some(tx);
    loop {
        if PAUSED.load(Ordering::SeqCst) && tx.is_none() {
            std::thread::sleep(std::time::Duration::from_millis(30));
            continue;
        }
        let want_excl = WANT_EXCLUSIVE.load(Ordering::SeqCst);
        // Exclusif si demandé ; sinon (ou s'il est refusé) partagé, mode Raw d'abord, puis normal.
        let mut excl_err = None;
        let opened = if want_excl {
            open_exclusive().or_else(|x| {
                excl_err = Some(x);
                open(true).or_else(|_| open(false))
            })
        } else {
            open(true).or_else(|_| open(false))
        };
        match opened {
            Ok(c) => play(&c, &engine, &mut tx, want_excl, excl_err),
            Err(err) => {
                // Au premier essai, on laisse piano.rs revenir à cpal.
                if let Some(t) = tx.take() {
                    let _ = t.send(Err(err));
                    return;
                }
            }
        }
        // Sortie perdue (casque branché, carte son changée…) : on rouvre la sortie par défaut.
        if !PAUSED.load(Ordering::SeqCst) {
            std::thread::sleep(std::time::Duration::from_millis(500));
        }
    }
}

/// Joue jusqu'à ce que la sortie disparaisse.
unsafe fn play(
    c: &Client,
    engine: &Arc<Mutex<Engine>>,
    tx: &mut Option<Sender<Result<(), String>>>,
    want_excl: bool,
    excl_err: Option<String>,
) {
    let fail = |tx: &mut Option<Sender<Result<(), String>>>, msg: String| {
        if let Some(t) = tx.take() {
            let _ = t.send(Err(msg));
        }
    };
    let event = match CreateEventW(None, false, false, None) {
        Ok(h) => h,
        Err(err) => return fail(tx, format!("événement : {err}")),
    };
    if let Err(err) = c.client.SetEventHandle(event) {
        let _ = CloseHandle(event);
        return fail(tx, format!("événement : {err}"));
    }
    if let Ok(mut e) = engine.lock() {
        e.set_sample_rate(c.sample_rate as f64);
    }
    // Partagé : deux périodes d'avance, assez pour ne pas craquer, sans retard inutile.
    // Exclusif : Windows demande un tampon entier à chaque réveil.
    // Avec une grande période (10 ms, pilotes qui refusent les petites), une période et demie suffit : le réveil
    // arrive juste après chaque lecture de Windows, qui ne reviendra pas avant une période entière.
    let ahead = if c.period * 1000 >= c.sample_rate * 5 { c.period * 3 / 2 } else { c.period * 2 };
    let target = if c.exclusive { c.buffer } else { ahead.min(c.buffer) };
    let mut tmp: Vec<f32> = vec![0.0; c.buffer as usize * c.channels];
    let bytes_per_sample = c.fmt.bytes();

    // Préremplit de silence puis démarre.
    if let Ok(p) = c.render.GetBuffer(target) {
        std::ptr::write_bytes(p, 0, target as usize * c.channels * bytes_per_sample);
        let _ = c.render.ReleaseBuffer(target, 0);
    }
    if let Err(err) = c.client.Start() {
        let _ = CloseHandle(event);
        return fail(tx, format!("démarrage : {err}"));
    }
    if let Some(t) = tx.take() {
        let _ = t.send(Ok(()));
    }
    let block = BLOCK.load(Ordering::SeqCst);
    crate::piano::set_output_info(c.sample_rate as f64, c.period, c.raw, c.exclusive, excl_err);

    loop {
        if PAUSED.load(Ordering::Relaxed) {
            break; // l'ASIO prend le relais
        }
        if WANT_EXCLUSIVE.load(Ordering::Relaxed) != want_excl || (c.exclusive && BLOCK.load(Ordering::Relaxed) != block) {
            break; // l'utilisateur a changé de mode ou de taille de bloc : on rouvre
        }
        if WaitForSingleObject(event, 200) != WAIT_OBJECT_0 {
            // Plus de réveil : la sortie a peut-être disparu.
            if c.client.GetCurrentPadding().is_err() {
                break;
            }
            continue;
        }
        let frames = if c.exclusive {
            c.buffer
        } else {
            let Ok(padding) = c.client.GetCurrentPadding() else { break };
            if padding >= target {
                continue;
            }
            target - padding
        };
        let Ok(p) = c.render.GetBuffer(frames) else { break };
        let n = frames as usize * c.channels;
        let out = &mut tmp[..n];
        match engine.lock() {
            Ok(mut e) => e.render(out, c.channels),
            Err(_) => out.iter_mut().for_each(|x| *x = 0.0),
        }
        write_samples(out, p, c.fmt);
        let _ = c.render.ReleaseBuffer(frames, 0);
    }
    let _ = c.client.Stop();
    let _ = CloseHandle(event);
}

/// Copie les échantillons flottants dans le tampon de Windows, au format de la carte.
unsafe fn write_samples(src: &[f32], dst: *mut u8, fmt: Fmt) {
    let n = src.len();
    match fmt {
        Fmt::F32 => std::ptr::copy_nonoverlapping(src.as_ptr(), dst as *mut f32, n),
        Fmt::I16 => {
            let d = std::slice::from_raw_parts_mut(dst as *mut i16, n);
            for (o, x) in d.iter_mut().zip(src) {
                *o = (x.clamp(-1.0, 1.0) * i16::MAX as f32) as i16;
            }
        }
        Fmt::I32 => {
            let d = std::slice::from_raw_parts_mut(dst as *mut i32, n);
            for (o, x) in d.iter_mut().zip(src) {
                *o = (x.clamp(-1.0, 1.0) as f64 * i32::MAX as f64) as i32;
            }
        }
        Fmt::I24 => {
            let d = std::slice::from_raw_parts_mut(dst, n * 3);
            for (i, x) in src.iter().enumerate() {
                let v = (x.clamp(-1.0, 1.0) * 8_388_607.0) as i32;
                d[3 * i] = v as u8;
                d[3 * i + 1] = (v >> 8) as u8;
                d[3 * i + 2] = (v >> 16) as u8;
            }
        }
    }
}
