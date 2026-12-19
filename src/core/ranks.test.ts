import { describe, expect, it } from 'vitest';
import { defaultState } from './storage';
import { goalsFor, nextRankOf, rankOf, RANKS } from './progress';
import { CHAPTERS } from '../content';

const doneChapters = (ids: string[]) => Object.fromEntries(CHAPTERS.filter((c) => ids.includes(c.id)).flatMap((c) => c.lessons.map((l) => [l.id, '2026-12-20'])));
const solid = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`c${i}`, { stability: 30, due: '2027-01-01' } as never]));

describe('rangs de maîtrise', () => {
  it('chaque rang (sauf le premier) a des objectifs, et tous les chapitres cités existent', () => {
    for (const r of RANKS.slice(1)) {
      const g = goalsFor(r.id, defaultState());
      expect(g.length).toBeGreaterThan(0);
      for (const x of g) expect(x.label).not.toMatch(/« (ab|kb)-/);
    }
  });
  it('un débutant est Apprenti, et vise Copiste', () => {
    expect(rankOf(defaultState()).id).toBe('apprenti');
    expect(nextRankOf(defaultState())?.id).toBe('copiste');
  });
  it('Copiste demande les deux premiers chapitres ET des cartes solides', () => {
    const s = { ...defaultState(), completed: doneChapters(['ab-1', 'kb-1']) };
    expect(rankOf(s).id).toBe('apprenti');
    expect(rankOf({ ...s, srs: solid(15) }).id).toBe('copiste');
  });
  it("l'XP seule ne donne aucun rang", () => {
    expect(rankOf({ ...defaultState(), xp: 99999 }).id).toBe('apprenti');
  });
});
