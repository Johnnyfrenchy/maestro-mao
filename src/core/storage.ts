// Persistance locale versionnée. Dans Tauri, localStorage est stocké dans le dossier de
// l'application (WebView2) et survit aux redémarrages ; une sauvegarde peut être exportée en JSON.
import { Emitter } from './events';
import type { SrsCardState } from './srs';

export interface AppState {
  version: 1;
  createdAt: string;
  xp: number;
  /** Leçons et exercices terminés : id -> date ISO */
  completed: Record<string, string>;
  /** Cartes de révision espacée : id -> état FSRS sérialisé */
  srs: Record<string, SrsCardState>;
  /** Jours de pratique (YYYY-MM-DD) -> minutes */
  practice: Record<string, number>;
  settings: { noteNames: 'fr' | 'en'; sessionMinutes: 5 | 15 | 45; /** Accueil du premier lancement vu */ onboarded?: boolean };
}

const KEY = 'maestro.state.v1';

export function defaultState(): AppState {
  return {
    version: 1,
    createdAt: new Date().toISOString(),
    xp: 0,
    completed: {},
    srs: {},
    practice: {},
    settings: { noteNames: 'fr', sessionMinutes: 15 },
  };
}

const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

/** Lecture de localStorage : 'empty' (rien), 'corrupt' (illisible) ou l'état. */
function readLocal(): AppState | 'empty' | 'corrupt' {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return 'empty';
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return 'corrupt';
    return { ...defaultState(), ...parsed };
  } catch {
    return 'corrupt';
  }
}

const initial = readLocal();
/** Tant que localStorage est vide ou illisible, on n'écrase rien (ni le fichier) avant d'avoir tenté la restauration. */
let writeLocked = typeof initial !== 'object';
let state: AppState = typeof initial === 'object' ? initial : defaultState();
export const stateChanged = new Emitter<AppState>();

export function getState(): AppState {
  return state;
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;

async function writeFileNow() {
  if (!isTauri) return;
  try {
    const { invoke } = await import('@tauri-apps/api/core');
    await invoke('save_progress', { json: JSON.stringify(state, null, 2) });
  } catch {
    /* la sauvegarde fichier est un filet de sécurité : on ne dérange pas l'utilisateur */
  }
}

function scheduleFileSave() {
  if (!isTauri || writeLocked) return;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { saveTimer = null; void writeFileNow(); }, 2000);
}

if (typeof window !== 'undefined') {
  // Ne perd pas les dernières secondes de progression quand on ferme la fenêtre.
  window.addEventListener('beforeunload', () => {
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; void writeFileNow(); }
  });
}

export function updateState(fn: (s: AppState) => void) {
  const next = structuredClone(state);
  fn(next);
  state = next;
  if (!writeLocked) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* quota plein ou stockage indisponible : la copie fichier prend le relais */
    }
  }
  scheduleFileSave();
  stateChanged.emit(state);
}

/**
 * Au démarrage : si localStorage est vide ou illisible, tente de restaurer la progression
 * depuis Documents/Maestro/progression.json. À appeler avant le rendu.
 */
export async function restoreFromFileIfNeeded(): Promise<boolean> {
  const local = readLocal();
  if (local !== 'empty' && local !== 'corrupt') { writeLocked = false; return false; }
  let restored = false;
  if (isTauri) {
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      const json = await invoke<string | null>('load_progress');
      if (json) {
        const parsed = JSON.parse(json);
        if (parsed?.version === 1) {
          state = { ...defaultState(), ...parsed };
          restored = true;
        }
      }
    } catch {
      /* fichier absent ou illisible : on repart de zéro */
    }
  }
  writeLocked = false;
  if (restored) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignoré */ }
    stateChanged.emit(state);
  } else if (local === 'corrupt') {
    // Garde une trace du contenu illisible avant de repartir à neuf.
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) localStorage.setItem(KEY + '.corrompu', raw);
    } catch { /* ignoré */ }
  }
  return restored;
}

export function exportState(): string {
  return JSON.stringify(state, null, 2);
}

export function importState(json: string) {
  const parsed = JSON.parse(json);
  if (parsed?.version !== 1) throw new Error('Fichier de sauvegarde non reconnu');
  updateState((s) => Object.assign(s, defaultState(), parsed));
}

export function resetState() {
  updateState((s) => Object.assign(s, defaultState()));
}

/** Exporte la sauvegarde en fichier JSON dans Documents/Maestro (ou téléchargement dans un navigateur). */
export async function exportStateToFile(): Promise<string> {
  const { saveFile } = await import('./files');
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  const name = `maestro-sauvegarde-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.json`;
  return saveFile(name, new TextEncoder().encode(exportState()), 'application/json');
}
