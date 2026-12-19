// Temps de pratique réel : onglet visible ET activité (clavier, souris, MIDI) dans la dernière minute.
// Un seul compteur global, quel que soit le nombre de composants qui utilisent le hook.
import { useEffect } from 'preact/hooks';
import { logPractice } from './progress';
import { midi } from './midi';

export const IDLE_MS = 60_000;
const MAX_STEP_MS = 10_000;

/** Logique pure : accumule le temps actif et rend des minutes entières à enregistrer. */
export class PracticeMeter {
  private ms = 0;
  private last: number | null = null;
  constructor(private idleMs = IDLE_MS) {}

  /** Appelé régulièrement. `lastActivity` = horodatage de la dernière interaction. */
  tick(now: number, visible: boolean, lastActivity: number): number {
    const prev = this.last;
    this.last = now;
    if (prev === null || !visible) return 0;
    // La période écoulée compte seulement tant que l'activité est récente.
    if (now - lastActivity <= this.idleMs) this.ms += Math.min(Math.max(0, now - prev), MAX_STEP_MS);
    return this.take();
  }

  /** Minutes entières accumulées (et retirées). */
  take(): number {
    const m = Math.floor(this.ms / 60_000);
    this.ms -= m * 60_000;
    return m;
  }

  /** Vide le reste : arrondi au plus proche (30 s ou plus = 1 min), ou 1 min mini si `atLeastOne` et du temps actif. */
  drain(atLeastOne = false): number {
    const m = this.take();
    const rest = this.ms;
    this.ms = 0;
    this.last = null;
    return m + (rest >= 30_000 || (atLeastOne && rest > 0 && m === 0) ? 1 : 0);
  }
}

const meter = new PracticeMeter();
let users = 0;
let timer: number | undefined;
let lastActivity = 0;
let unsub: Array<() => void> = [];

const visible = () => typeof document === 'undefined' || document.visibilityState === 'visible';
const touch = () => { lastActivity = Date.now(); };
const flushMinutes = (m: number) => { if (m > 0) logPractice(m); };

function start() {
  touch();
  const evs = ['keydown', 'pointerdown', 'pointermove', 'wheel'] as const;
  evs.forEach((e) => addEventListener(e, touch, { passive: true }));
  const off = midi.events.on(touch);
  unsub = [() => evs.forEach((e) => removeEventListener(e, touch)), off];
  meter.drain();
  timer = window.setInterval(() => flushMinutes(meter.tick(Date.now(), visible(), lastActivity)), 5000);
}

function stop() {
  window.clearInterval(timer);
  unsub.forEach((f) => f());
  unsub = [];
  flushMinutes(meter.drain());
}

/** Enregistre le temps accumulé maintenant (ex. fin de leçon : au moins 1 min si tu as vraiment travaillé). */
export function flushPractice(atLeastOne = false) {
  flushMinutes(meter.drain(atLeastOne));
}

/** À appeler dans un outil d'entraînement : compte le temps réellement actif, sans double comptage. */
export function usePracticeTimer() {
  useEffect(() => {
    if (users++ === 0) start();
    return () => { if (--users === 0) stop(); };
  }, []);
}
