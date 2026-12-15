import { describe, expect, it } from 'vitest';
import { accuracy, isPass, judgeTiming, noteScore, pickTarget, starsFor, velocityClass, velocityRespected } from './grooveLogic';

describe('judgeTiming', () => {
  it('classe selon les fenêtres', () => {
    expect(judgeTiming(0)).toBe('perfect');
    expect(judgeTiming(-40)).toBe('perfect');
    expect(judgeTiming(41)).toBe('good');
    expect(judgeTiming(-90)).toBe('good');
    expect(judgeTiming(-91)).toBe('early');
    expect(judgeTiming(180)).toBe('late');
    expect(judgeTiming(181)).toBe('miss');
    expect(judgeTiming(-400)).toBe('miss');
  });
});

describe('score', () => {
  it('pondère les jugements', () => {
    expect(noteScore('perfect')).toBe(1);
    expect(noteScore('good')).toBe(0.7);
    expect(noteScore('late')).toBe(0.4);
    expect(noteScore('wrong')).toBe(0);
    expect(noteScore('perfect', false)).toBe(0.5);
  });
  it('moyenne et étoiles', () => {
    expect(accuracy([])).toBe(0);
    expect(accuracy([1, 0.7, 0.4, 0])).toBeCloseTo(0.525);
    expect(starsFor(0.59)).toBe(0);
    expect(starsFor(0.6)).toBe(1);
    expect(starsFor(0.8)).toBe(2);
    expect(starsFor(0.95)).toBe(3);
  });
  it('nuances', () => {
    expect(velocityClass(59)).toBe('soft');
    expect(velocityClass(60)).toBe('medium');
    expect(velocityClass(100)).toBe('medium');
    expect(velocityClass(101)).toBe('hard');
    expect(velocityRespected(undefined, 5)).toBe(true);
    expect(velocityRespected('hard', 90)).toBe(false);
  });
});

describe('isPass', () => {
  it('exige Tempo, tempo cible et précision', () => {
    expect(isPass({ mode: 'tempo', tempoPct: 100, acc: 0.8 })).toBe(true);
    expect(isPass({ mode: 'tempo', tempoPct: 90, acc: 1 })).toBe(false);
    expect(isPass({ mode: 'wait', tempoPct: 100, acc: 1 })).toBe(false);
    expect(isPass({ mode: 'tempo', tempoPct: 110, acc: 0.85, pass: 0.9 })).toBe(false);
  });
});

describe('pickTarget', () => {
  const spb = 0.5; // 120 bpm
  const cands = [
    { id: 0, beat: 0, note: 60, done: false },
    { id: 1, beat: 1, note: 62, done: false },
  ];
  it('trouve la bonne note', () => {
    expect(pickTarget(cands, 62, 1.1, spb)).toMatchObject({ kind: 'match', id: 1 });
  });
  it('fausse note si mauvaise hauteur proche', () => {
    expect(pickTarget(cands, 64, 1.0, spb)).toMatchObject({ kind: 'wrong', id: 1 });
  });
  it('ignore ce qui est trop loin ou déjà joué', () => {
    expect(pickTarget(cands, 60, 0.5, spb)).toBeNull();
    expect(pickTarget([{ ...cands[0], done: true }], 60, 0, spb)).toBeNull();
  });
});

import { masteryStars, nextTempo } from './grooveLogic';
describe('masteryStars', () => {
  it('récompense le tempo puis le mode examen', () => {
    expect(masteryStars({ mode: 'wait', tempoPct: 100, exam: false, acc: 1 })).toBe(1);
    expect(masteryStars({ mode: 'tempo', tempoPct: 70, exam: false, acc: 0.95 })).toBe(2);
    expect(masteryStars({ mode: 'tempo', tempoPct: 100, exam: false, acc: 0.95 })).toBe(2);
    expect(masteryStars({ mode: 'tempo', tempoPct: 90, exam: true, acc: 0.95 })).toBe(2);
    expect(masteryStars({ mode: 'tempo', tempoPct: 100, exam: true, acc: 0.92 })).toBe(3);
    expect(masteryStars({ mode: 'tempo', tempoPct: 100, exam: true, acc: 0.85 })).toBe(1);
    expect(masteryStars({ mode: 'tempo', tempoPct: 100, exam: true, acc: 0.5 })).toBe(0);
  });
});
describe('nextTempo', () => {
  it('monte de 10 % jusqu’au tempo cible', () => {
    expect(nextTempo(70, 0.95)).toBe(80);
    expect(nextTempo(95, 0.95)).toBe(100);
    expect(nextTempo(100, 1)).toBe(100);
    expect(nextTempo(70, 0.8)).toBe(70);
  });
});
