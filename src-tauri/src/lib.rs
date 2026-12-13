mod live;
mod midi;

use live::LiveState;
use midi::{MidiOutState, MidiState};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(MidiState::default())
        .manage(MidiOutState::default())
        .manage(LiveState::default())
        .setup(|app| {
            midi::spawn_device_watcher(app.handle().clone());
            live::spawn_live_watcher(app.handle().clone());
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
            live::live_status
        ])
        .run(tauri::generate_context!())
        .expect("erreur au lancement de Maestro");
}
