// Aventure : XP, rangs, leçons terminées, jours de pratique.
import { getState, updateState } from './storage';
import { localDayKey } from './dates';

export interface Rank { id: string; name: string; minXp: number; motto: string }

export const RANKS: Rank[] = [
  { id: 'apprenti', name: 'Apprenti', minXp: 0, motto: 'Tu découvres l\'atelier et tes outils.' },
  { id: 'copiste', name: 'Copiste', minXp: 500, motto: 'Tu sais reproduire ce que tu entends et ce que tu lis.' },
  { id: 'arrangeur', name: 'Arrangeur', minXp: 1500, motto: 'Tu construis des morceaux entiers dans Live.' },
  { id: 'compositeur', name: 'Compositeur', minXp: 3500, motto: 'Tes idées deviennent des morceaux qui tiennent debout.' },
  { id: 'maestro', name: 'Maestro', minXp: 7000, motto: 'Tu diriges l\'orchestre, de l\'idée au mix.' },
];

export function rankFor(xp: number): Rank {
  return [...RANKS].reverse().find((r) => xp >= r.minXp)!;
}

export function nextRank(xp: number): Rank | null {
  return RANKS.find((r) => r.minXp > xp) ?? null;
}

export function isDone(id: string): boolean {
  return !!getState().completed[id];
}

const today = () => localDayKey();

/** Marque une leçon/un exercice comme terminé et donne l'XP (une seule fois par id). */
export function complete(id: string, xp: number) {
  updateState((s) => {
    if (!s.completed[id]) {
      s.completed[id] = new Date().toISOString();
      s.xp += xp;
    }
  });
}

/** XP de pratique (révisions, exercices refaits) : donnée à chaque fois. */
export function addXp(xp: number) {
  updateState((s) => {
    s.xp += xp;
  });
}

export function logPractice(minutes: number) {
  updateState((s) => {
    s.practice[today()] = (s.practice[today()] ?? 0) + minutes;
  });
}

/** Série de jours consécutifs avec de la pratique (aujourd'hui ou hier compris). */
export function streak(): number {
  const days = getState().practice;
  let n = 0;
  const d = new Date();
  if (!days[today()]) d.setDate(d.getDate() - 1);
  while (days[localDayKey(d)]) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
