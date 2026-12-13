mod midi;

use midi::MidiState;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(MidiState::default())
        .setup(|app| {
            midi::spawn_device_watcher(app.handle().clone());
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![midi::midi_list_inputs, midi::midi_connect])
        .run(tauri::generate_context!())
        .expect("erreur au lancement de Maestro");
}
