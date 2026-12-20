//! Détection d'Ableton Live : vérifie chaque seconde si un processus « Ableton Live … » tourne.

use serde::Serialize;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use std::time::Duration;
use sysinfo::{ProcessRefreshKind, ProcessesToUpdate, System};
use tauri::{AppHandle, Emitter, State};

#[derive(Clone, Serialize, Default, PartialEq)]
pub struct LiveStatus {
    pub running: bool,
    /// Nom du programme, ex. « Ableton Live 12 Suite »
    pub name: Option<String>,
}

/// Live tourne-t-il ? Lu par le moteur de son pour rendre l'ASIO à Live (un seul programme à la fois).
pub static LIVE_RUNNING: AtomicBool = AtomicBool::new(false);

#[derive(Default)]
pub struct LiveState(pub Mutex<LiveStatus>);

fn detect(sys: &mut System) -> LiveStatus {
    sys.refresh_processes_specifics(ProcessesToUpdate::All, true, ProcessRefreshKind::nothing());
    for p in sys.processes().values() {
        let name = p.name().to_string_lossy().to_string();
        if name.to_lowercase().starts_with("ableton live") {
            let clean = name.trim_end_matches(".exe").trim_end_matches(".EXE").to_string();
            return LiveStatus { running: true, name: Some(clean) };
        }
    }
    LiveStatus::default()
}

#[tauri::command]
pub fn live_status(state: State<LiveState>) -> LiveStatus {
    state.0.lock().map(|s| s.clone()).unwrap_or_default()
}

pub fn spawn_live_watcher(app: AppHandle) {
    std::thread::spawn(move || {
        let Ok(mut sys) = System::new() else { return };
        let mut last = LiveStatus { running: false, name: Some(String::new()) }; // force un premier envoi
        loop {
            let now = detect(&mut sys);
            LIVE_RUNNING.store(now.running, Ordering::SeqCst);
            if now != last {
                if let Some(state) = tauri::Manager::try_state::<LiveState>(&app) {
                    if let Ok(mut s) = state.0.lock() {
                        *s = now.clone();
                    }
                }
                let _ = app.emit("live-status", now.clone());
                last = now;
            }
            // Chaque seconde : Live doit trouver l'ASIO libre dès son lancement.
            std::thread::sleep(Duration::from_secs(1));
        }
    });
}
