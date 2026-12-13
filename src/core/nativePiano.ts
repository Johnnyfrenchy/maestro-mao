// Piano natif (Rust + WASAPI) : bien plus réactif que l'audio de la WebView.
// Quand il est actif, le thread MIDI joue lui-même les notes du Launchkey, sans passer par l'interface.
const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

let ready = false;
let error: string | null = null;
let enabled = localStorage.getItem('maestro.nativeSound') !== 'off';
const listeners = new Set<() => void>();

async function invoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  const core = await import('@tauri-apps/api/core');
  return core.invoke<T>(cmd, args);
}

export const nativeAvailable = () => isTauri;
export const nativeActive = () => isTauri && ready && enabled;
export const nativeEnabled = () => enabled;
export const nativeStatus = () => ({ ready, error, enabled, available: isTauri });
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
  for (let i = 0; i < 120 && !ready; i++) {
    try {
      const s = await invoke<{ ready: boolean; error: string | null }>('piano_status');
      ready = s.ready; error = s.error;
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
