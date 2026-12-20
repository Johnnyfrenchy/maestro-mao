//! Sortie audio Windows à très faible latence (WASAPI partagé, IAudioClient3).
//!
//! cpal remplit tout le tampon de Windows (souvent 10 à 20 ms) à chaque réveil, ce qui ajoute
//! autant de retard. Ici on demande la plus petite période que le pilote accepte (souvent 128 ou
//! 144 échantillons, ~3 ms), on ne garde que deux périodes d'avance, on passe en mode « Raw »
//! (sans les effets audio de Windows) et le fil tourne en priorité « Pro Audio ».
//! Toujours en mode partagé : Live et les autres applis continuent d'avoir le son.
//! En cas d'échec, piano.rs revient à cpal.

use crate::piano::Engine;
use std::sync::mpsc::Sender;
use std::sync::{Arc, Mutex};
use windows::core::{w, GUID};
use windows::Win32::Foundation::{CloseHandle, WAIT_OBJECT_0};
use windows::Win32::Media::Audio::{
    eConsole, eRender, AudioCategory_Media, AudioClientProperties, IAudioClient3, IAudioRenderClient,
    IMMDeviceEnumerator, MMDeviceEnumerator, AUDCLNT_STREAMFLAGS_EVENTCALLBACK, AUDCLNT_STREAMOPTIONS_NONE,
    AUDCLNT_STREAMOPTIONS_RAW, WAVEFORMATEX,
};
use windows::Win32::Media::Audio::WAVEFORMATEXTENSIBLE;
use windows::Win32::Media::KernelStreaming::WAVE_FORMAT_EXTENSIBLE;
use windows::Win32::Media::Multimedia::{KSDATAFORMAT_SUBTYPE_IEEE_FLOAT, WAVE_FORMAT_IEEE_FLOAT};
use windows::Win32::System::Com::{CoCreateInstance, CoInitializeEx, CoTaskMemFree, CLSCTX_ALL, COINIT_MULTITHREADED};
use windows::Win32::System::Threading::{AvSetMmThreadCharacteristicsW, CreateEventW, WaitForSingleObject};

#[derive(Clone, Copy, PartialEq)]
enum Fmt {
    F32,
    I16,
}

struct Client {
    client: IAudioClient3,
    render: IAudioRenderClient,
    channels: usize,
    fmt: Fmt,
    sample_rate: u32,
    period: u32,
    buffer: u32,
    raw: bool,
}

/// Lance la sortie dans un fil dédié. Envoie `Ok(())` ou `Err` sur `tx`, puis joue sans fin.
pub fn spawn(engine: Arc<Mutex<Engine>>, tx: Sender<Result<(), String>>) {
    std::thread::Builder::new()
        .name("maestro-audio".into())
        .spawn(move || unsafe { run(engine, tx) })
        .ok();
}

unsafe fn open(raw: bool) -> Result<Client, String> {
    let e = |w: &'static str| move |err: windows::core::Error| format!("{w} : {err}");
    let enumerator: IMMDeviceEnumerator = CoCreateInstance(&MMDeviceEnumerator, None, CLSCTX_ALL).map_err(e("énumérateur"))?;
    let device = enumerator.GetDefaultAudioEndpoint(eRender, eConsole).map_err(e("sortie par défaut"))?;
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
            client: client.clone(),
            render,
            channels: f.nChannels.max(1) as usize,
            fmt,
            sample_rate: f.nSamplesPerSec,
            period,
            buffer,
            raw,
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
        // Mode Raw d'abord (moins de traitement), sinon mode normal.
        match open(true).or_else(|_| open(false)) {
            Ok(c) => play(&c, &engine, &mut tx),
            Err(err) => {
                // Au premier essai, on laisse piano.rs revenir à cpal.
                if let Some(t) = tx.take() {
                    let _ = t.send(Err(err));
                    return;
                }
            }
        }
        // Sortie perdue (casque branché, carte son changée…) : on rouvre la sortie par défaut.
        std::thread::sleep(std::time::Duration::from_millis(500));
    }
}

/// Joue jusqu'à ce que la sortie disparaisse.
unsafe fn play(c: &Client, engine: &Arc<Mutex<Engine>>, tx: &mut Option<Sender<Result<(), String>>>) {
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
    // Deux périodes d'avance : assez pour ne pas craquer, sans retard inutile.
    let target = (c.period * 2).min(c.buffer);
    let mut tmp: Vec<f32> = vec![0.0; c.buffer as usize * c.channels];
    let bytes_per_sample = if c.fmt == Fmt::F32 { 4 } else { 2 };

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
    crate::piano::set_output_info(c.sample_rate as f64, c.period, c.raw);

    loop {
        if WaitForSingleObject(event, 200) != WAIT_OBJECT_0 {
            // Plus de réveil : la sortie a peut-être disparu.
            if c.client.GetCurrentPadding().is_err() {
                break;
            }
            continue;
        }
        let Ok(padding) = c.client.GetCurrentPadding() else { break };
        if padding >= target {
            continue;
        }
        let frames = target - padding;
        let Ok(p) = c.render.GetBuffer(frames) else { break };
        let n = frames as usize * c.channels;
        let out = &mut tmp[..n];
        match engine.lock() {
            Ok(mut e) => e.render(out, c.channels),
            Err(_) => out.iter_mut().for_each(|x| *x = 0.0),
        }
        match c.fmt {
            Fmt::F32 => std::ptr::copy_nonoverlapping(out.as_ptr(), p as *mut f32, n),
            Fmt::I16 => {
                let dst = std::slice::from_raw_parts_mut(p as *mut i16, n);
                for (d, x) in dst.iter_mut().zip(out.iter()) {
                    *d = (x.clamp(-1.0, 1.0) * i16::MAX as f32) as i16;
                }
            }
        }
        let _ = c.render.ReleaseBuffer(frames, 0);
    }
    let _ = c.client.Stop();
    let _ = CloseHandle(event);
}
