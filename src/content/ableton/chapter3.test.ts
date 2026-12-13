import { describe, expect, it } from 'vitest';
import { abletonChapter3 } from './chapter3';
import { SHORTCUTS_3 } from './shortcuts3';
import { MIX_CARDS } from '../mixCards';
import { SHORTCUTS } from '../shortcuts';

const lessons = abletonChapter3.lessons;
const cards = [...SHORTCUTS, ...SHORTCUTS_3, ...MIX_CARDS];

describe('chapitre ab-3', () => {
  it('10 leçons aux ids ab-3-01 à ab-3-10, uniques', () => {
    expect(lessons.map((l) => l.id)).toEqual(Array.from({ length: 10 }, (_, i) => `ab-3-${String(i + 1).padStart(2, '0')}`));
  });
  it('durées et xp dans les bornes', () => {
    for (const l of lessons) {
      expect(l.minutes).toBeGreaterThanOrEqual(8);
      expect(l.minutes).toBeLessThanOrEqual(15);
      expect(l.xp).toBeGreaterThanOrEqual(40);
      expect(l.xp).toBeLessThanOrEqual(70);
    }
  });
  it('quiz valides', () => {
    for (const l of lessons) for (const s of l.steps) {
      if (s.kind !== 'quiz') continue;
      expect(s.choices.length, l.id).toBeGreaterThanOrEqual(2);
      expect(Number.isInteger(s.answer) && s.answer >= 0 && s.answer < s.choices.length, `${l.id}: ${s.question}`).toBe(true);
    }
  });
  it('ids de cartes uniques et bien formés', () => {
    const ids = cards.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of SHORTCUTS_3) { expect(c.id.startsWith('sc3-')).toBe(true); expect(c.deck).toBe('raccourcis'); }
    for (const c of MIX_CARDS) { expect(c.id.startsWith('mix-')).toBe(true); expect(c.deck).toBe('theorie'); }
    expect(SHORTCUTS_3.length).toBeGreaterThanOrEqual(8);
    expect(SHORTCUTS_3.length).toBeLessThanOrEqual(15);
    expect(MIX_CARDS.length).toBeGreaterThanOrEqual(15);
    expect(MIX_CARDS.length).toBeLessThanOrEqual(20);
  });
  it('unlocksCards existent', () => {
    const ids = new Set(cards.map((c) => c.id));
    for (const l of lessons) for (const id of l.unlocksCards ?? []) expect(ids.has(id), `${l.id} → ${id}`).toBe(true);
  });
  it('toutes les cartes sont débloquées par une leçon', () => {
    const used = new Set(lessons.flatMap((l) => l.unlocksCards ?? []));
    for (const c of [...SHORTCUTS_3, ...MIX_CARDS]) expect(used.has(c.id), c.id).toBe(true);
  });
});
