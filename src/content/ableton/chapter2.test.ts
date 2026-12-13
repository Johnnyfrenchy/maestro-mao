import { describe, expect, it } from 'vitest';
import { abletonChapter2 } from './chapter2';
import { SHORTCUTS } from '../shortcuts';
import { SHORTCUTS_2 } from './shortcuts2';

describe('abletonChapter2', () => {
  it('a des ids de leçons uniques', () => {
    const ids = abletonChapter2.lessons.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toHaveLength(9);
  });

  it('a des quiz valides', () => {
    for (const l of abletonChapter2.lessons) {
      for (const s of l.steps) {
        if (s.kind === 'quiz') {
          expect(s.choices.length).toBeGreaterThanOrEqual(2);
          expect(Number.isInteger(s.answer)).toBe(true);
          expect(s.answer).toBeGreaterThanOrEqual(0);
          expect(s.answer).toBeLessThan(s.choices.length);
        }
      }
    }
  });

  it('a des cartes SHORTCUTS_2 uniques et sans collision', () => {
    const ids = SHORTCUTS_2.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(SHORTCUTS.some((c) => c.id === id)).toBe(false);
  });

  it('référence uniquement des cartes existantes', () => {
    const all = new Set([...SHORTCUTS, ...SHORTCUTS_2].map((c) => c.id));
    for (const l of abletonChapter2.lessons) {
      for (const id of l.unlocksCards ?? []) expect(all.has(id), `${l.id} -> ${id}`).toBe(true);
    }
  });
});
