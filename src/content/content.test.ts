import { describe, expect, it } from 'vitest';
import { CARDS, CHAPTERS } from './index';

const lessons = CHAPTERS.flatMap((c) => c.lessons);

describe('contenu pédagogique', () => {
  it('ids de leçons uniques', () => {
    const ids = lessons.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('ids de cartes uniques', () => {
    const ids = CARDS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('tous les unlocksCards existent', () => {
    const ids = new Set(CARDS.map((c) => c.id));
    for (const l of lessons) for (const id of l.unlocksCards ?? []) expect(ids.has(id), `${l.id} → ${id}`).toBe(true);
  });

  it('chaque carte de raccourci est débloquée par une leçon', () => {
    const unlocked = new Set(lessons.flatMap((l) => l.unlocksCards ?? []));
    const orphans = CARDS.filter((c) => (c.deck === 'raccourcis' || c.deck === 'launchkey') && !unlocked.has(c.id)).map((c) => c.id);
    expect(orphans).toEqual([]);
  });

  it('chaque quiz a une réponse valide', () => {
    for (const l of lessons) {
      for (const s of l.steps) {
        if (s.kind !== 'quiz') continue;
        expect(s.choices.length, l.id).toBeGreaterThanOrEqual(2);
        expect(Number.isInteger(s.answer) && s.answer >= 0 && s.answer < s.choices.length, `${l.id}: ${s.question}`).toBe(true);
      }
    }
  });

  it('notes des étapes play, listen et groove entre 36 et 96', () => {
    const ok = (m: number, where: string) => expect(m >= 36 && m <= 96, `${where}: ${m}`).toBe(true);
    for (const l of lessons) {
      for (const s of l.steps) {
        if (s.kind === 'play') s.notes.forEach((m) => ok(m, l.id));
        if (s.kind === 'listen') s.chords.flat().forEach((m) => ok(m, l.id));
        if (s.kind === 'groove') s.groove.notes.forEach((g) => ok(g.note, `${l.id}/${s.groove.id}`));
      }
    }
  });
});
