//! « Niveau 2 » du lien avec Live : dialogue OSC avec le script AbletonOSC (MIT, ideoforms),
//! installé dans la User Library de Live. AbletonOSC écoute sur le port 11000 et répond sur 11001.

use rosc::{decoder, encoder, OscMessage, OscPacket, OscType};
use serde_json::Value;
use std::net::UdpSocket;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::time::{Duration, Instant};
use tauri::{AppHandle, Manager, State};

#[derive(Default)]
pub struct OscState(Mutex<Option<UdpSocket>>);

fn to_osc(v: &Value) -> OscType {
    match v {
        Value::Bool(b) => OscType::Bool(*b),
        Value::Number(n) if n.is_i64() => OscType::Int(n.as_i64().unwrap_or(0) as i32),
        Value::Number(n) => OscType::Float(n.as_f64().unwrap_or(0.0) as f32),
        Value::String(s) => OscType::String(s.clone()),
        _ => OscType::Nil,
    }
}

fn from_osc(v: &OscType) -> Value {
    match v {
        OscType::Int(i) => Value::from(*i),
        OscType::Long(i) => Value::from(*i),
        OscType::Float(f) => Value::from(*f as f64),
        OscType::Double(f) => Value::from(*f),
        OscType::String(s) => Value::from(s.clone()),
        OscType::Bool(b) => Value::from(*b),
        _ => Value::Null,
    }
}

fn find_message(packet: OscPacket, address: &str) -> Option<OscMessage> {
    match packet {
        OscPacket::Message(m) if m.addr == address => Some(m),
        OscPacket::Message(_) => None,
        OscPacket::Bundle(b) => b.content.into_iter().find_map(|p| find_message(p, address)),
    }
}

/// Envoie une requête OSC à AbletonOSC et attend la réponse portant la même adresse (1 s max).
#[tauri::command(async)]
pub fn osc_query(state: State<'_, OscState>, address: String, args: Vec<Value>, timeout_ms: Option<u64>) -> Result<Vec<Value>, String> {
    // `command(async)` : la fonction reste synchrone mais Tauri l'exécute hors du thread principal,
    // donc une requête sans réponse (Live fermé) ne gèle pas la fenêtre.
    let mut guard = state.0.lock().map_err(|e| e.to_string())?;
    if guard.is_none() {
        let sock = UdpSocket::bind("127.0.0.1:11001").map_err(|e| format!("Port 11001 indisponible : {e}"))?;
        *guard = Some(sock);
    }
    let sock = guard.as_ref().unwrap();
    // Vide les réponses en retard d'une requête précédente.
    sock.set_nonblocking(true).ok();
    let mut buf = [0u8; 65536];
    // (Sous Windows, un envoi précédent sans destinataire laisse une erreur ConnectionReset : on l'ignore.)
    for _ in 0..64 {
        match sock.recv_from(&mut buf) {
            Ok(_) => continue,
            Err(e) if e.kind() == std::io::ErrorKind::ConnectionReset => continue,
            Err(_) => break,
        }
    }
    sock.set_nonblocking(false).ok();

    let msg = OscPacket::Message(OscMessage { addr: address.clone(), args: args.iter().map(to_osc).collect() });
    let bytes = encoder::encode(&msg).map_err(|e| e.to_string())?;
    sock.send_to(&bytes, "127.0.0.1:11000").map_err(|e| e.to_string())?;

    let deadline = Instant::now() + Duration::from_millis(timeout_ms.unwrap_or(1000));
    loop {
        let left = deadline.saturating_duration_since(Instant::now());
        if left.is_zero() {
            return Err("Pas de réponse de Live (AbletonOSC est-il activé ?)".into());
        }
        sock.set_read_timeout(Some(left)).ok();
        match sock.recv_from(&mut buf) {
            Ok((n, _)) => {
                if let Ok((_, packet)) = decoder::decode_udp(&buf[..n]) {
                    if let Some(m) = find_message(packet, &address) {
                        return Ok(m.args.iter().map(from_osc).collect());
                    }
                }
            }
            Err(e) if e.kind() == std::io::ErrorKind::ConnectionReset => {
                // Live n'écoute pas (encore) : on attend un peu avant de conclure.
                std::thread::sleep(Duration::from_millis(20));
            }
            Err(_) => return Err("Pas de réponse de Live (AbletonOSC est-il activé ?)".into()),
        }
    }
}

fn remote_scripts_dir(app: &AppHandle) -> Result<PathBuf, String> {
    Ok(app
        .path()
        .document_dir()
        .map_err(|e| e.to_string())?
        .join("Ableton")
        .join("User Library")
        .join("Remote Scripts"))
}

fn copy_dir(src: &Path, dst: &Path) -> std::io::Result<()> {
    std::fs::create_dir_all(dst)?;
    for entry in std::fs::read_dir(src)? {
        let entry = entry?;
        let target = dst.join(entry.file_name());
        if entry.file_type()?.is_dir() {
            copy_dir(&entry.path(), &target)?;
        } else {
            std::fs::copy(entry.path(), target)?;
        }
    }
    Ok(())
}

/// Le script AbletonOSC est-il présent dans la User Library de Live ?
#[tauri::command]
pub fn ableton_osc_installed(app: AppHandle) -> Result<bool, String> {
    Ok(remote_scripts_dir(&app)?.join("AbletonOSC").join("__init__.py").exists())
}

/// Copie le script AbletonOSC fourni avec Maestro dans « Documents/Ableton/User Library/Remote Scripts ».
#[tauri::command]
pub fn ableton_osc_install(app: AppHandle) -> Result<String, String> {
    let src = app
        .path()
        .resolve("AbletonOSC", tauri::path::BaseDirectory::Resource)
        .map_err(|e| e.to_string())?;
    if !src.exists() {
        return Err(format!("Script introuvable dans l'installation : {}", src.display()));
    }
    let dst = remote_scripts_dir(&app)?.join("AbletonOSC");
    copy_dir(&src, &dst).map_err(|e| e.to_string())?;
    Ok(dst.to_string_lossy().to_string())
}
