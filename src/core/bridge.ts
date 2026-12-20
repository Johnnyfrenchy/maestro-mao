// Relie le MIDI au son (le Launchkey joue le piano de l'app) et le clavier d'ordinateur au MIDI.
import { midi } from './midi';
import { ensureAudio, getMasterVolume, noteOff as toneOff, noteOn as toneOn, setMasterVolume } from './audio';
import { nativeActive, nativePlay, nativeSetDrumMode, nativeSetMap, nativeSetVolume, onNativeChange, setDirect, startNative } from './nativePiano';
import { drumHit, drumNoteOf } from './drums';

let soundOn = localStorage.getItem('maestro.sound') !== 'off';
export const isSoundOn = () => soundOn;
export function setSoundOn(v: boolean) {
  soundOn = v;
  localStorage.setItem('maestro.sound', v ? 'on' : 'off');
  syncDirect();
}

/** Volume général (moteur natif + son de l'interface), de 0 à 2. */
export const getVolume = getMasterVolume;
export function setVolume(v: number) {
  setMasterVolume(v);
  nativeSetVolume(getMasterVolume());
}

/** Le thread MIDI natif joue-t-il lui-même le Launchkey ? Oui dès qu'il est prêt : il sait aussi appliquer
 *  le filtre du bac à sable et jouer la batterie, donc les notes ne repassent jamais par l'interface. */
let directOn = false;
function syncDirect() {
  directOn = nativeActive() && soundOn;
  if (nativeActive()) {
    nativeSetMap(noteMap ? Array.from({ length: 128 }, (_, n) => noteMap!(n).filter((x) => x >= 0 && x <= 127)) : null);
    nativeSetDrumMode(drumMode > 0);
    nativeSetVolume(getMasterVolume());
  }
  setDirect(directOn);
}
const noteOn = (n: number, v: number) => (nativeActive() ? nativePlay([[0x90, n, Math.max(1, v)]]) : toneOn(n, v));
const noteOff = (n: number) => (nativeActive() ? nativePlay([[0x80, n, 0]]) : toneOff(n));

/** Rangée AZERTY : Q S D F G H J K L M = touches blanches, Z E T Y U O P = noires (à partir de Do3). */
const AZERTY: Record<string, number> = { q: 0, z: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12, o: 13, l: 14, p: 15, m: 16 };
let octaveBase = 60;

/** Transforme une note jouée en notes entendues (verrouillage de gamme, accords à une touche). [] = ignorée. */
export type NoteMap = (note: number) => number[];
let noteMap: NoteMap | null = null;
const sounding = new Map<number, number[]>();
export function setNoteMap(f: NoteMap | null) { noteMap = f; syncDirect(); }

/** Mode batterie (exercices de pads) : toutes les notes jouent des sons de batterie, plus de piano. Compteur d'usages. */
let drumMode = 0;
export function setDrumMode(on: boolean) { drumMode = Math.max(0, drumMode + (on ? 1 : -1)); syncDirect(); }

export function startBridge() {
  onNativeChange(syncDirect);
  startNative();
  midi.soundHook = (e) => {
    if (!soundOn) return;
    // Notes, pads et pédale du Launchkey déjà joués par le moteur natif, directement depuis le thread MIDI.
    if (directOn && e.device !== 'écran') return;
    // Pads de batterie (canal 10), ou tout le clavier en mode batterie : sons de batterie, pas de piano.
    if (e.channel === 10 || drumMode > 0) {
      if (e.type === 'noteon') {
        const d = drumNoteOf(e);
        if (d !== null) { if (nativeActive()) nativePlay([[0x99, d, Math.max(1, e.velocity)]]); else drumHit(d, e.velocity); }
      }
      return;
    }
    if (e.type === 'noteon') {
      const out = noteMap ? noteMap(e.note) : [e.note];
      sounding.get(e.note)?.forEach(noteOff);
      sounding.set(e.note, out);
      out.forEach((n) => noteOn(n, e.velocity));
    }
    if (e.type === 'noteoff') {
      (sounding.get(e.note) ?? [e.note]).forEach(noteOff);
      sounding.delete(e.note);
    }
  };
  // Débloque l'audio au premier clic ou à la première touche (contrainte WebView).
  const unlock = () => ensureAudio();
  addEventListener('pointerdown', unlock, { once: true });
  addEventListener('keydown', unlock, { once: true });

  addEventListener('keydown', (e) => {
    const tag = (e.target as HTMLElement)?.tagName;
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || tag === 'INPUT' || tag === 'TEXTAREA') return;
    const k = e.key.toLowerCase();
    if (k === 'w') { octaveBase = Math.max(24, octaveBase - 12); return; }
    if (k === 'x') { octaveBase = Math.min(96, octaveBase + 12); return; }
    // Nuance au clavier d'ordinateur : Maj = fort, Verr. Maj = doux, sinon moyen.
    const vel = e.shiftKey && !e.getModifierState('CapsLock') ? 118 : e.getModifierState('CapsLock') && !e.shiftKey ? 40 : 90;
    if (k in AZERTY) midi.inject('noteon', octaveBase + AZERTY[k], vel);
  });
  addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k in AZERTY) midi.inject('noteoff', octaveBase + AZERTY[k]);
  });
}
