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
  settings: { noteNames: 'fr' | 'en'; sessionMinutes: 5 | 15 | 45 };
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

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw) };
  } catch {
    return defaultState();
  }
}

let state: AppState = load();
export const stateChanged = new Emitter<AppState>();

export function getState(): AppState {
  return state;
}

export function updateState(fn: (s: AppState) => void) {
  const next = structuredClone(state);
  fn(next);
  state = next;
  localStorage.setItem(KEY, JSON.stringify(state));
  stateChanged.emit(state);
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
