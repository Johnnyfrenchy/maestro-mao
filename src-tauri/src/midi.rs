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
        let input = new_input()?;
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
                    let _ = handle.emit("midi-message", MidiMessage { device: device.clone(), bytes: bytes.to_vec() });
                },
                (),
            )
            .map_err(|e| e.to_string())?;
        conns.insert(name, conn);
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
