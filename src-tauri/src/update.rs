//! Mises à jour : Maestro regarde la dernière Release publique sur GitHub, télécharge
//! l'installeur et le lance. (Pas besoin de clé de signature : le dépôt est public et tout passe en HTTPS.)

use serde::Serialize;
use std::io::Read;
use tauri::AppHandle;

const LATEST: &str = "https://api.github.com/repos/Johnnyfrenchy/maestro-mao/releases/latest";
const ALLOWED_PREFIX: &str = "https://github.com/Johnnyfrenchy/maestro-mao/releases/download/";

#[derive(Serialize)]
pub struct UpdateInfo {
    current: String,
    latest: String,
    available: bool,
    url: Option<String>,
    notes: String,
}

fn parse(v: &str) -> (u64, u64, u64) {
    let mut it = v.trim_start_matches('v').split('.').map(|p| p.parse::<u64>().unwrap_or(0));
    (it.next().unwrap_or(0), it.next().unwrap_or(0), it.next().unwrap_or(0))
}

#[tauri::command]
pub async fn update_check(app: AppHandle) -> Result<UpdateInfo, String> {
    let current = app.package_info().version.to_string();
    tauri::async_runtime::spawn_blocking(move || {
        let body: serde_json::Value = ureq::get(LATEST)
            .set("User-Agent", "Maestro-app")
            .set("Accept", "application/vnd.github+json")
            .call()
            .map_err(|e| format!("Impossible de joindre GitHub : {e}"))?
            .into_json()
            .map_err(|e| e.to_string())?;
        let latest = body["tag_name"].as_str().unwrap_or("").trim_start_matches('v').to_string();
        let url = body["assets"].as_array().and_then(|a| {
            a.iter()
                .filter_map(|x| x["browser_download_url"].as_str())
                .find(|u| u.ends_with("-setup.exe"))
                .map(String::from)
        });
        let notes = body["body"].as_str().unwrap_or("").to_string();
        let available = !latest.is_empty() && parse(&latest) > parse(&current) && url.is_some();
        Ok(UpdateInfo { current, latest, available, url, notes })
    })
    .await
    .map_err(|e| e.to_string())?
}

/// Télécharge l'installeur dans le dossier temporaire, le lance, puis ferme Maestro.
#[tauri::command]
pub async fn update_install(app: AppHandle, url: String) -> Result<(), String> {
    if !url.starts_with(ALLOWED_PREFIX) || !url.ends_with(".exe") {
        return Err("Adresse de mise à jour refusée".into());
    }
    let path = tauri::async_runtime::spawn_blocking(move || -> Result<std::path::PathBuf, String> {
        let resp = ureq::get(&url).set("User-Agent", "Maestro-app").call().map_err(|e| e.to_string())?;
        let mut bytes = Vec::new();
        resp.into_reader().take(500 * 1024 * 1024).read_to_end(&mut bytes).map_err(|e| e.to_string())?;
        if bytes.len() < 1024 * 1024 {
            return Err("Téléchargement incomplet".into());
        }
        let name = url.rsplit('/').next().unwrap_or("Maestro-setup.exe").to_string();
        let path = std::env::temp_dir().join(name);
        std::fs::write(&path, &bytes).map_err(|e| e.to_string())?;
        Ok(path)
    })
    .await
    .map_err(|e| e.to_string())??;
    // /P : installation « passive » (barre de progression, aucune question) ; /UPDATE : installe par-dessus
    // sans proposer de désinstaller l'ancienne version ; /R : relance Maestro à la fin.
    std::process::Command::new(&path).args(["/P", "/UPDATE", "/R"]).spawn().map_err(|e| format!("Lancement de l'installeur impossible : {e}"))?;
    app.exit(0);
    Ok(())
}
