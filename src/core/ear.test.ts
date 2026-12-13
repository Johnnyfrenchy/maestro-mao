import { beforeEach, describe, expect, it } from 'vitest';
import {
  EAR_KINDS, PASS_SCORE, SERIES_LENGTH, bestScore, generateQuestion, generateSeries, isLevelPassed, isLevelUnlocked, makeRng, recordSeries, starsFor,
  type EarKind,
} from './ear';
import { CHORDS, pitchClass, scaleById } from './theory';

const store: Record<string, string> = {};
(globalThis as any).localStorage = {
  getItem: (k: string) => store[k] ?? null,
  setItem: (k: string, v: string) => { store[k] = v; },
  removeItem: (k: string) => { delete store[k]; },
};

const all = EAR_KINDS.flatMap((k) => Array.from({ length: k.levels }, (_, i) => ({ kind: k.kind, level: i + 1 })));

describe('générateurs', () => {
  it('sont déterministes avec la même graine', () => {
    expect(generateSeries('degree', 2, 42)).toEqual(generateSeries('degree', 2, 42));
  });

  it('une série fait 10 questions', () => {
    expect(generateSeries('chord', 1, 1)).toHaveLength(SERIES_LENGTH);
  });

  it.each(all)('$kind niveau $level : bonne réponse dans les choix, sans doublon', ({ kind, level }) => {
    for (const q of generateSeries(kind, level, 7)) {
      expect(q.answerIndex).toBeGreaterThanOrEqual(0);
      expect(q.answerIndex).toBeLessThan(q.choices.length);
      expect(new Set(q.choices).size).toBe(q.choices.length);
      expect(q.explain.length).toBeGreaterThan(5);
    }
  });

  it('degré : la note jouée correspond au degré annoncé', () => {
    const rng = makeRng(3);
    for (const level of [1, 2, 3, 4]) {
      for (let i = 0; i < 40; i++) {
        const q = generateQuestion('degree', level, rng);
        const degree = Number(q.choices[q.answerIndex].split(' ')[0]);
        const tonic = q.playback.cadence![0][0];
        const iv = scaleById(level === 4 ? 'minor' : 'major').intervals[degree - 1];
        expect(pitchClass(q.playback.notes![0])).toBe(pitchClass(tonic + iv));
        expect(q.answerNotes).toEqual(q.playback.notes);
        expect(q.playback.cadence).toHaveLength(4);
        if (level === 1) expect([1, 3, 5]).toContain(degree);
        if (level === 2) expect(degree).toBeLessThanOrEqual(5);
      }
    }
  });

  it('intervalle : demi-tons corrects, harmonique seulement au niveau 3', () => {
    const rng = makeRng(5);
    const names: Record<string, number> = { 'Tierce majeure': 4, 'Quinte juste': 7, Octave: 12, 'Tierce mineure': 3, 'Quarte juste': 5, 'Seconde majeure': 2 };
    let harmonic = false;
    for (const level of [1, 2, 3]) {
      for (let i = 0; i < 60; i++) {
        const q = generateQuestion('interval', level, rng);
        const [a, b] = q.playback.notes!;
        const name = q.choices[q.answerIndex];
        if (names[name] !== undefined) expect(b - a).toBe(names[name]);
        expect(b).toBeGreaterThan(a);
        expect(q.answerNotes).toEqual([b]);
        if (level < 3) expect(q.playback.harmonic).toBeFalsy();
        else if (q.playback.harmonic) harmonic = true;
        if (level === 1) expect(['Tierce majeure', 'Quinte juste', 'Octave']).toContain(name);
      }
    }
    expect(harmonic).toBe(true);
  });

  it('accord : les notes jouées ont la bonne qualité', () => {
    const rng = makeRng(9);
    const byLabel: Record<string, string> = { Majeur: 'maj', Mineur: 'min', Diminué: 'dim', Augmenté: 'aug', Sus2: 'sus2', Sus4: 'sus4', 'Majeur 7': 'maj7', 'Mineur 7': 'min7', '7 de dominante': 'dom7' };
    for (const level of [1, 2, 3, 4]) {
      for (let i = 0; i < 40; i++) {
        const q = generateQuestion('chord', level, rng);
        const chord = CHORDS.find((c) => c.id === byLabel[q.choices[q.answerIndex]])!;
        const notes = q.playback.chords![0];
        expect(notes.map((n) => n - notes[0])).toEqual(chord.intervals);
      }
    }
    expect(generateQuestion('chord', 1, rng).choices).toEqual(['Majeur', 'Mineur']);
    expect(generateQuestion('chord', 4, rng).choices).toHaveLength(9);
  });

  it('progression : 4 accords, 4 propositions, cadence', () => {
    for (const level of [1, 2, 3]) {
      for (const q of generateSeries('progression', level, 11)) {
        expect(q.choices).toHaveLength(4);
        expect(q.playback.chords).toHaveLength(4);
        expect(q.playback.cadence).toHaveLength(4);
      }
    }
    expect(generateSeries('progression', 2, 1)[0].choices.every((c) => c.startsWith('i'))).toBe(true);
  });
});

describe('maîtrise', () => {
  beforeEach(() => { for (const k of Object.keys(store)) delete store[k]; });

  it('8/10 réussit le niveau, 7/10 non', () => {
    expect(isLevelPassed(PASS_SCORE)).toBe(true);
    expect(isLevelPassed(7)).toBe(false);
  });

  it('étoiles', () => {
    expect([7, 8, 9, 10].map(starsFor)).toEqual([0, 1, 2, 3]);
  });

  it('déblocage du niveau suivant et meilleur score', () => {
    const kind: EarKind = 'chord';
    expect(isLevelUnlocked(kind, 1)).toBe(true);
    expect(isLevelUnlocked(kind, 2)).toBe(false);
    recordSeries(kind, 1, 6);
    expect(isLevelUnlocked(kind, 2)).toBe(false);
    recordSeries(kind, 1, 9);
    expect(isLevelUnlocked(kind, 2)).toBe(true);
    recordSeries(kind, 1, 7);
    expect(bestScore(kind, 1)).toBe(9);
  });
});

import { cadenceFor as cad } from './ear';
import { describe as d2, expect as e2, it as i2 } from 'vitest';
d2('cadence mineure', () => {
  i2('reste dans le mineur naturel (pas de sensible)', () => {
    const minorPcs = new Set([0, 2, 3, 5, 7, 8, 10].map((i) => (9 + i) % 12));
    cad(57, true).flat().forEach((n) => e2(minorPcs.has(((n % 12) + 12) % 12)).toBe(true));
  });
});
