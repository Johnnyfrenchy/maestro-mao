mod live;
mod midi;
mod osc;
mod piano;
mod update;

use live::LiveState;
use midi::{MidiOutState, MidiState};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(MidiState::default())
        .manage(MidiOutState::default())
        .manage(LiveState::default())
        .manage(osc::OscState::default())
        .setup(|app| {
            midi::spawn_device_watcher(app.handle().clone());
            live::spawn_live_watcher(app.handle().clone());
            piano::init(app.handle());
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            midi::midi_list_inputs,
            midi::midi_connect,
            midi::midi_list_outputs,
            midi::midi_out_connect,
            midi::midi_out_disconnect,
            midi::midi_send,
            midi::midi_play,
            midi::midi_stop,
            live::live_status,
            osc::osc_query,
            osc::ableton_osc_installed,
            osc::ableton_osc_install,
            update::update_check,
            piano::piano_status,
            piano::piano_set_direct,
            piano::piano_play,
            update::update_install,
            save_to_documents,
            open_documents_folder
        ])
        .run(tauri::generate_context!())
        .expect("erreur au lancement de Maestro");
}

/// Enregistre un fichier (ex. un .mid de l'Atelier) dans « Documents/Maestro » et renvoie son chemin complet.
#[tauri::command]
fn save_to_documents(app: tauri::AppHandle, name: String, bytes: Vec<u8>) -> Result<String, String> {
    use tauri::Manager;
    let safe: String = name
        .chars()
        .map(|c| if c.is_alphanumeric() || " -_.()".contains(c) { c } else { '_' })
        .collect();
    let dir = app.path().document_dir().map_err(|e| e.to_string())?.join("Maestro");
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let path = dir.join(safe);
    std::fs::write(&path, bytes).map_err(|e| e.to_string())?;
    Ok(path.to_string_lossy().to_string())
}

/// Ouvre le dossier « Documents/Maestro » dans l'Explorateur Windows.
#[tauri::command]
fn open_documents_folder(app: tauri::AppHandle) -> Result<(), String> {
    use tauri::Manager;
    let dir = app.path().document_dir().map_err(|e| e.to_string())?.join("Maestro");
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    #[cfg(target_os = "windows")]
    std::process::Command::new("explorer").arg(&dir).spawn().map_err(|e| e.to_string())?;
    Ok(())
}
