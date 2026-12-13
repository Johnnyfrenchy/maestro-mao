//! MIDI natif : lit les entrées (Launchkey, etc.) et renvoie chaque message à l'interface
//! sous forme d'événement Tauri « midi-message ». Surveille aussi les branchements.

use midir::{Ignore, MidiInput, MidiInputConnection};
use serde::Serialize;
use std::collections::HashMap;
use std::sync::Mutex;
use std::time::Duration;
use tauri::{AppHandle, Emitter, State};

#[derive(Default)]
pub struct MidiState {
    connections: Mutex<HashMap<String, MidiInputConnection<()>>>,
}

#[derive(Clone, Serialize)]
struct MidiMessage {
    device: String,
    bytes: Vec<u8>,
}

fn new_input() -> Result<MidiInput, String> {
    let mut input = MidiInput::new("Maestro").map_err(|e| e.to_string())?;
    input.ignore(Ignore::All); // ignore SysEx, horloge et active sensing
    Ok(input)
}

fn list_names() -> Vec<String> {
    match new_input() {
        Ok(input) => input.ports().iter().filter_map(|p| input.port_name(p).ok()).collect(),
        Err(_) => vec![],
    }
}

#[tauri::command]
pub fn midi_list_inputs() -> Vec<String> {
    list_names()
}

/// Se connecte aux ports demandés (et se déconnecte des autres). Renvoie les ports connectés.
#[tauri::command]
pub fn midi_connect(app: AppHandle, state: State<MidiState>, names: Vec<String>) -> Result<Vec<String>, String> {
    let mut conns = state.connections.lock().map_err(|e| e.to_string())?;
    conns.retain(|name, _| names.contains(name));
    for name in names {
        if conns.contains_key(&name) {
            continue;
        }
        // Un port occupé (ex. déjà ouvert par Live) ne doit pas empêcher de connecter les autres.
        let Ok(input) = new_input() else { continue };
        let port = input
            .ports()
            .into_iter()
            .find(|p| input.port_name(p).map(|n| n == name).unwrap_or(false));
        let Some(port) = port else { continue };
        let handle = app.clone();
        let device = name.clone();
        let conn = input
            .connect(
                &port,
                "maestro-in",
                move |_stamp, bytes, _| {
                    // On ne transmet que notes et contrôleurs : l'aftertouch, l'horloge et l'active sensing
                    // du Launchkey inonderaient l'interface et retarderaient les notes.
                    match bytes.first().map(|b| b & 0xF0) {
                        Some(0x80) | Some(0x90) | Some(0xB0) => {}
                        _ => return,
                    }
                    // Le son d'abord, directement depuis ce thread.
                    crate::piano::handle_midi(bytes);
                    let _ = handle.emit("midi-message", MidiMessage { device: device.clone(), bytes: bytes.to_vec() });
                },
                (),
            );
        if let Ok(conn) = conn {
            conns.insert(name, conn);
        }
    }
    Ok(conns.keys().cloned().collect())
}

/// Vérifie toutes les 2 secondes si la liste des appareils a changé et prévient l'interface.
pub fn spawn_device_watcher(app: AppHandle) {
    std::thread::spawn(move || {
        let mut last: Vec<String> = list_names();
        loop {
            std::thread::sleep(Duration::from_secs(2));
            let now = list_names();
            if now != last {
                let _ = app.emit("midi-devices", now.clone());
                last = now;
            }
        }
    });
}

// ---------------------------------------------------------------------------
// Sortie MIDI : envoyer des notes vers Ableton Live via un port virtuel (loopMIDI).
// ---------------------------------------------------------------------------

use midir::{MidiOutput, MidiOutputConnection};
use std::sync::Arc;

#[derive(Default)]
pub struct MidiOutState {
    conn: Arc<Mutex<Option<(String, MidiOutputConnection)>>>,
    /// Incrémenté à chaque nouvelle lecture : une lecture plus ancienne s'arrête d'elle-même.
    generation: Arc<Mutex<u64>>,
}

#[derive(serde::Deserialize)]
pub struct TimedMessage {
    /// Instant d'envoi en millisecondes depuis le début de la lecture
    at: u64,
    bytes: Vec<u8>,
}

#[tauri::command]
pub fn midi_list_outputs() -> Vec<String> {
    match MidiOutput::new("Maestro") {
        Ok(out) => out.ports().iter().filter_map(|p| out.port_name(p).ok()).collect(),
        Err(_) => vec![],
    }
}

/// Ouvre le port de sortie `name` (ferme le précédent). Renvoie le nom du port ouvert.
#[tauri::command]
pub fn midi_out_connect(state: State<MidiOutState>, name: String) -> Result<String, String> {
    let mut guard = state.conn.lock().map_err(|e| e.to_string())?;
    if let Some((current, _)) = guard.as_ref() {
        if *current == name {
            return Ok(name);
        }
    }
    *guard = None;
    let out = MidiOutput::new("Maestro").map_err(|e| e.to_string())?;
    let port = out
        .ports()
        .into_iter()
        .find(|p| out.port_name(p).map(|n| n == name).unwrap_or(false))
        .ok_or_else(|| format!("Port introuvable : {name}"))?;
    let conn = out.connect(&port, "maestro-out").map_err(|e| e.to_string())?;
    *guard = Some((name.clone(), conn));
    Ok(name)
}

#[tauri::command]
pub fn midi_out_disconnect(state: State<MidiOutState>) {
    if let Ok(mut g) = state.conn.lock() {
        *g = None;
    }
}

#[tauri::command]
pub fn midi_send(state: State<MidiOutState>, bytes: Vec<u8>) -> Result<(), String> {
    let mut guard = state.conn.lock().map_err(|e| e.to_string())?;
    let (_, conn) = guard.as_mut().ok_or("Aucun port de sortie ouvert")?;
    conn.send(&bytes).map_err(|e| e.to_string())
}

fn all_notes_off(conn: &mut MidiOutputConnection) {
    for ch in 0..16u8 {
        let _ = conn.send(&[0xB0 | ch, 123, 0]);
    }
}

/// Joue une suite de messages horodatés dans un fil dédié (timing précis, indépendant de l'interface).
#[tauri::command]
pub fn midi_play(state: State<MidiOutState>, messages: Vec<TimedMessage>) -> Result<(), String> {
    if state.conn.lock().map_err(|e| e.to_string())?.is_none() {
        return Err("Aucun port de sortie ouvert".into());
    }
    let conn = state.conn.clone();
    let generation = state.generation.clone();
    let my_gen = {
        let mut g = generation.lock().map_err(|e| e.to_string())?;
        *g += 1;
        *g
    };
    let mut messages = messages;
    messages.sort_by_key(|m| m.at);
    std::thread::spawn(move || {
        let start = std::time::Instant::now();
        for m in messages {
            let target = Duration::from_millis(m.at);
            let elapsed = start.elapsed();
            if target > elapsed {
                std::thread::sleep(target - elapsed);
            }
            if *generation.lock().unwrap() != my_gen {
                return; // une nouvelle lecture ou un stop a pris la main
            }
            if let Ok(mut g) = conn.lock() {
                if let Some((_, c)) = g.as_mut() {
                    let _ = c.send(&m.bytes);
                }
            }
        }
    });
    Ok(())
}

/// Arrête toute lecture en cours et coupe toutes les notes.
#[tauri::command]
pub fn midi_stop(state: State<MidiOutState>) {
    if let Ok(mut g) = state.generation.lock() {
        *g += 1;
    }
    if let Ok(mut g) = state.conn.lock() {
        if let Some((_, c)) = g.as_mut() {
            all_notes_off(c);
        }
    }
}
