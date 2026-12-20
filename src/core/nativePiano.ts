// Piano natif (Rust + WASAPI) : bien plus réactif que l'audio de la WebView.
// Quand il est actif, le thread MIDI joue lui-même les notes du Launchkey, sans passer par l'interface.
const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

let ready = false;
let error: string | null = null;
let output: string | null = null;
let enabled = localStorage.getItem('maestro.nativeSound') !== 'off';
/** Pilote de sortie : 'asio' (comme Live), 'shared' (Windows partagé) ou 'exclusive' (Windows exclusif). */
export type Driver = 'asio' | 'shared' | 'exclusive';
let driver: Driver = (localStorage.getItem('maestro.driver') as Driver | null)
  ?? (localStorage.getItem('maestro.exclusive') === 'on' ? 'exclusive' : 'asio');
let block = Number(localStorage.getItem('maestro.block') ?? '256') || 256;
const listeners = new Set<() => void>();

async function invoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  const core = await import('@tauri-apps/api/core');
  return core.invoke<T>(cmd, args);
}

export const nativeAvailable = () => isTauri;
export const nativeActive = () => isTauri && ready && enabled;
export const nativeEnabled = () => enabled;
export const nativeStatus = () => ({ ready, error, output, enabled, driver, block, available: isTauri });
export function onNativeChange(f: () => void) { listeners.add(f); return () => listeners.delete(f); }
const changed = () => listeners.forEach((f) => f());

export function setNativeEnabled(v: boolean) {
  enabled = v;
  localStorage.setItem('maestro.nativeSound', v ? 'on' : 'off');
  changed();
}

/** Attend que le moteur natif ait chargé ses échantillons (quelques secondes au démarrage). */
export async function startNative() {
  if (!isTauri) return;
  invoke('piano_set_block', { frames: block }).catch(() => {});
  applyDriver();
  // L'ASIO (un seul programme à la fois, Live compris) et le mode exclusif (plus de son ailleurs) ne servent que lorsque
  // Maestro est au premier plan : dès qu'on passe à une autre fenêtre, il rend la carte son et repasse par Windows.
  addEventListener('focus', applyDriver);
  addEventListener('blur', applyDriver);
  document.addEventListener('visibilitychange', applyDriver);
  for (let i = 0; i < 120 && !ready; i++) {
    try {
      const s = await invoke<{ ready: boolean; error: string | null; output: string | null }>('piano_status');
      ready = s.ready; error = s.error; output = s.output;
      if (ready || error) break;
    } catch (e) { error = String(e); break; }
    await new Promise((r) => setTimeout(r, 500));
  }
  changed();
}

export function setDirect(on: boolean) {
  if (isTauri) invoke('piano_set_direct', { on }).catch(() => {});
}

export function nativePlay(messages: number[][]) {
  if (isTauri && messages.length) invoke('piano_play', { messages }).catch(() => {});
}

/** Filtre du bac à sable appliqué par le moteur natif : 128 listes de notes entendues, ou null. */
export function nativeSetMap(map: number[][] | null) {
  if (isTauri) invoke('piano_set_map', { map }).catch(() => {});
}

/** Mode batterie : le moteur natif joue la batterie sur toutes les touches. */
export function nativeSetDrumMode(on: boolean) {
  if (isTauri) invoke('piano_set_drum_mode', { on }).catch(() => {});
}

/** Volume général du moteur natif (0 à 2). */
export function nativeSetVolume(volume: number) {
  if (isTauri) invoke('piano_set_volume', { volume }).catch(() => {});
}

/** Change de pilote de sortie et relit l'état de la sortie une fois rouverte. */
export function setNativeDriver(d: Driver) {
  driver = d;
  localStorage.setItem('maestro.driver', d);
  changed();
  applyDriver();
}

let sent = '';
/** ASIO ou exclusif seulement si choisi ET que la fenêtre de Maestro est au premier plan. */
function applyDriver() {
  if (!isTauri) return;
  const front = document.visibilityState === 'visible' && document.hasFocus();
  const asio = driver === 'asio' && front;
  const excl = driver === 'exclusive' && front;
  const key = `${asio}/${excl}`;
  if (key === sent) return;
  sent = key;
  invoke('piano_set_asio', { on: asio }).catch(() => {});
  invoke('piano_set_exclusive', { on: excl }).catch(() => {});
  refreshOutput();
}

/** Taille de bloc en ASIO et en mode exclusif (128 = le plus réactif, 512 = le plus stable). */
export function setNativeBlock(frames: number) {
  block = frames;
  localStorage.setItem('maestro.block', String(frames));
  changed();
  if (!isTauri) return;
  invoke('piano_set_block', { frames }).catch(() => {});
  refreshOutput();
}

/** Relit l'état de la sortie quelques fois (l'ouverture de l'ASIO peut prendre une ou deux secondes). */
function refreshOutput() {
  for (const ms of [600, 1500, 4000]) {
    setTimeout(async () => {
      try {
        const s = await invoke<{ ready: boolean; error: string | null; output: string | null }>('piano_status');
        output = s.output; changed();
      } catch { /* rien */ }
    }, ms);
  }
}
