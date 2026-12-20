mod drums;
mod live;
#[cfg(windows)]
mod lowlat;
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
            piano::piano_set_map,
            piano::piano_set_drum_mode,
            piano::piano_set_volume,
            piano::piano_set_exclusive,
            piano::piano_set_block,
            piano::piano_set_asio,
            update::update_install,
            save_to_documents,
            open_documents_folder,
            save_progress,
            load_progress,
            open_url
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

fn maestro_dir(app: &tauri::AppHandle) -> Result<std::path::PathBuf, String> {
    use tauri::Manager;
    let dir = app.path().document_dir().map_err(|e| e.to_string())?.join("Maestro");
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir)
}

/// Écriture atomique : fichier temporaire dans le même dossier, puis renommage.
fn write_atomic(path: &std::path::Path, data: &[u8]) -> Result<(), String> {
    use std::io::Write;
    let tmp = path.with_extension("json.tmp");
    {
        let mut f = std::fs::File::create(&tmp).map_err(|e| e.to_string())?;
        f.write_all(data).map_err(|e| e.to_string())?;
        f.sync_all().map_err(|e| e.to_string())?;
    }
    // Sous Windows, rename écrase la destination existante (MoveFileEx avec REPLACE_EXISTING).
    std::fs::rename(&tmp, path).map_err(|e| {
        let _ = std::fs::remove_file(&tmp);
        e.to_string()
    })
}

/// Jour courant (UTC) au format AAAA-MM-JJ, sans dépendance supplémentaire.
fn today_string() -> String {
    let secs = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_secs() as i64)
        .unwrap_or(0);
    let z = secs.div_euclid(86400) + 719_468;
    let era = z.div_euclid(146_097);
    let doe = z.rem_euclid(146_097);
    let yoe = (doe - doe / 1460 + doe / 36_524 - doe / 146_096) / 365;
    let y = yoe + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let d = doy - (153 * mp + 2) / 5 + 1;
    let m = if mp < 10 { mp + 3 } else { mp - 9 };
    let y = if m <= 2 { y + 1 } else { y };
    format!("{y:04}-{m:02}-{d:02}")
}

/// Sauvegarde la progression dans « Documents/Maestro/progression.json » (écriture atomique)
/// et garde une copie par jour dans « sauvegardes » (les 7 dernières).
#[tauri::command]
fn save_progress(app: tauri::AppHandle, json: String) -> Result<(), String> {
    // Refuse d'écrire un contenu qui n'est pas du JSON valide : on ne doit jamais abîmer la bonne copie.
    serde_json::from_str::<serde_json::Value>(&json).map_err(|e| format!("JSON invalide : {e}"))?;
    let dir = maestro_dir(&app)?;
    write_atomic(&dir.join("progression.json"), json.as_bytes())?;

    let backups = dir.join("sauvegardes");
    std::fs::create_dir_all(&backups).map_err(|e| e.to_string())?;
    write_atomic(&backups.join(format!("progression-{}.json", today_string())), json.as_bytes())?;
    let mut names: Vec<String> = std::fs::read_dir(&backups)
        .map_err(|e| e.to_string())?
        .filter_map(|e| e.ok())
        .map(|e| e.file_name().to_string_lossy().to_string())
        .filter(|n| n.starts_with("progression-") && n.ends_with(".json"))
        .collect();
    names.sort(); // les dates ISO se trient chronologiquement
    while names.len() > 7 {
        let old = names.remove(0);
        let _ = std::fs::remove_file(backups.join(old));
    }
    Ok(())
}

/// Relit la progression sauvegardée ; en cas de fichier principal absent ou illisible, essaie la copie la plus récente.
#[tauri::command]
fn load_progress(app: tauri::AppHandle) -> Result<Option<String>, String> {
    let dir = maestro_dir(&app)?;
    let valid = |s: &str| serde_json::from_str::<serde_json::Value>(s).is_ok();
    if let Ok(s) = std::fs::read_to_string(dir.join("progression.json")) {
        if valid(&s) {
            return Ok(Some(s));
        }
    }
    let backups = dir.join("sauvegardes");
    let mut names: Vec<String> = match std::fs::read_dir(&backups) {
        Ok(rd) => rd
            .filter_map(|e| e.ok())
            .map(|e| e.file_name().to_string_lossy().to_string())
            .filter(|n| n.starts_with("progression-") && n.ends_with(".json"))
            .collect(),
        Err(_) => return Ok(None),
    };
    names.sort();
    for n in names.into_iter().rev() {
        if let Ok(s) = std::fs::read_to_string(backups.join(n)) {
            if valid(&s) {
                return Ok(Some(s));
            }
        }
    }
    Ok(None)
}

/// Ouvre un lien https dans le navigateur par défaut.
#[tauri::command]
fn open_url(url: String) -> Result<(), String> {
    if !url.starts_with("https://") || url.chars().any(|c| c.is_control() || c == ' ') {
        return Err("Seuls les liens https:// sont autorisés".into());
    }
    #[cfg(target_os = "windows")]
    {
        use std::os::windows::process::CommandExt;
        std::process::Command::new("rundll32")
            .args(["url.dll,FileProtocolHandler", &url])
            .creation_flags(0x0800_0000) // CREATE_NO_WINDOW
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    #[cfg(not(target_os = "windows"))]
    {
        let _ = &url;
    }
    Ok(())
}
