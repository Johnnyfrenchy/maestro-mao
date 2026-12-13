// Logique pure de l'entraîneur de rythme : jugement du timing, score, étoiles.
import type { GrooveNote } from '../content/types';

export type Judgement = 'perfect' | 'good' | 'early' | 'late' | 'miss' | 'wrong';

/** Fenêtres de jugement en millisecondes (écart absolu). */
export const WINDOWS = { perfect: 40, good: 90, max: 180 } as const;

export const JUDGEMENT_LABEL: Record<Judgement, string> = {
  perfect: 'Parfait',
  good: 'Bien',
  early: 'En avance',
  late: 'En retard',
  miss: 'Raté',
  wrong: 'Fausse note',
};

export const JUDGEMENT_POINTS: Record<Judgement, number> = {
  perfect: 1,
  good: 0.7,
  early: 0.4,
  late: 0.4,
  miss: 0,
  wrong: 0,
};

/** deltaMs = instant joué - instant attendu (négatif = en avance). */
export function judgeTiming(deltaMs: number): Judgement {
  const a = Math.abs(deltaMs);
  if (a <= WINDOWS.perfect) return 'perfect';
  if (a <= WINDOWS.good) return 'good';
  if (a <= WINDOWS.max) return deltaMs < 0 ? 'early' : 'late';
  return 'miss';
}

export type Dynamics = NonNullable<GrooveNote['velocity']>;

export function velocityClass(v: number): Dynamics {
  if (v < 60) return 'soft';
  if (v <= 100) return 'medium';
  return 'hard';
}

export function velocityRespected(expected: Dynamics | undefined, played: number): boolean {
  return expected === undefined || velocityClass(played) === expected;
}

/** Score d'une note (0..1). Une nuance non respectée ne retire que la moitié du poids de la note. */
export function noteScore(j: Judgement, velocityOk = true): number {
  const base = JUDGEMENT_POINTS[j];
  return velocityOk ? base : base * 0.5;
}

/** Précision moyenne 0..1. */
export function accuracy(scores: number[]): number {
  if (scores.length === 0) return 0;
  return scores.reduce((a, b) => a + b, 0) / scores.length;
}

export function starsFor(acc: number): 0 | 1 | 2 | 3 {
  if (acc >= 0.95) return 3;
  if (acc >= 0.8) return 2;
  if (acc >= 0.6) return 1;
  return 0;
}

/** Un passage valide l'exercice : mode Tempo, tempo cible (100 %) ou plus, précision suffisante. */
export function isPass(opts: { mode: 'wait' | 'tempo'; tempoPct: number; acc: number; pass?: number }): boolean {
  return opts.mode === 'tempo' && opts.tempoPct >= 100 && opts.acc >= (opts.pass ?? 0.8);
}

export interface Candidate { id: number; beat: number; note: number; done: boolean }
export type Pick = { kind: 'match' | 'wrong'; id: number; deltaMs: number };

/**
 * Choisit la note visée par une touche jouée à `playedBeat` (en temps, position absolue).
 * Priorité à la même hauteur dans la fenêtre max ; sinon la note la plus proche d'une autre hauteur (fausse note).
 */
export function pickTarget(cands: Candidate[], pitch: number, playedBeat: number, spb: number): Pick | null {
  let best: Pick | null = null;
  let bestAbs = Infinity;
  let bestWrong: Pick | null = null;
  let bestWrongAbs = Infinity;
  for (const c of cands) {
    if (c.done) continue;
    const delta = (playedBeat - c.beat) * spb * 1000;
    const a = Math.abs(delta);
    if (a > WINDOWS.max) continue;
    if (c.note === pitch) {
      if (a < bestAbs) { bestAbs = a; best = { kind: 'match', id: c.id, deltaMs: delta }; }
    } else if (a < bestWrongAbs) {
      bestWrongAbs = a; bestWrong = { kind: 'wrong', id: c.id, deltaMs: delta };
    }
  }
  return best ?? bestWrong;
}
