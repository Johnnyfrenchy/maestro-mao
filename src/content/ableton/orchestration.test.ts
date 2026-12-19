import { describe, expect, it } from 'vitest';
import { abletonChapterOrchestration as chapter } from './orchestration';
import { ORCHESTRA_CARDS } from '../orchestraCards';
import { THEORY_CARDS } from '../theoryCards';

describe('abletonChapterOrchestration', () => {
  it('a des ids de leçons uniques et préfixés', () => {
    const ids = chapter.lessons.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toHaveLength(10);
    for (const id of ids) expect(id.startsWith('ab-or-')).toBe(true);
    expect(chapter.id).toBe('ab-or');
    expect(chapter.space).toBe('ableton');
  });

  it('a des quiz valides', () => {
    for (const l of chapter.lessons) {
      for (const s of l.steps) {
        if (s.kind !== 'quiz') continue;
        expect(s.choices.length).toBeGreaterThanOrEqual(2);
        expect(Number.isInteger(s.answer), `${l.id}: ${s.question}`).toBe(true);
        expect(s.answer).toBeGreaterThanOrEqual(0);
        expect(s.answer).toBeLessThan(s.choices.length);
      }
    }
  });

  it('garde les notes play, listen et groove entre 36 et 96', () => {
    const ok = (m: number, where: string) => expect(m >= 36 && m <= 96, `${where}: ${m}`).toBe(true);
    for (const l of chapter.lessons) {
      for (const s of l.steps) {
        if (s.kind === 'play') s.notes.forEach((m) => ok(m, l.id));
        if (s.kind === 'listen') s.chords.flat().forEach((m) => ok(m, l.id));
        if (s.kind === 'groove') s.groove.notes.forEach((g) => ok(g.note, `${l.id}/${s.groove.id}`));
      }
    }
  });

  it('respecte le format des leçons (durée, xp, étapes, interaction)', () => {
    for (const l of chapter.lessons) {
      expect(l.minutes, l.id).toBeGreaterThanOrEqual(10);
      expect(l.minutes, l.id).toBeLessThanOrEqual(18);
      expect(l.xp, l.id).toBeGreaterThanOrEqual(45);
      expect(l.xp, l.id).toBeLessThanOrEqual(70);
      expect(l.steps.length, l.id).toBeGreaterThanOrEqual(7);
      expect(l.steps.length, l.id).toBeLessThanOrEqual(11);
      expect(l.steps.some((s) => ['play', 'listen', 'midi', 'liveCheck', 'groove'].includes(s.kind)), l.id).toBe(true);
    }
  });

  it('n\'utilise ni tiret cadratin ni lien hors du manuel FR', () => {
    const text = JSON.stringify(chapter) + JSON.stringify(ORCHESTRA_CARDS);
    expect(text.includes('—')).toBe(false);
    for (const l of chapter.lessons) {
      for (const s of l.steps) if (s.kind === 'link') expect(s.url.startsWith('https://www.ableton.com/fr/manual/')).toBe(true);
    }
  });

  it('a des cartes orch- uniques, sans collision, toutes débloquées par une leçon', () => {
    const ids = ORCHESTRA_CARDS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of ORCHESTRA_CARDS) {
      expect(c.id.startsWith('orch-')).toBe(true);
      expect(c.deck).toBe('theorie');
      expect(THEORY_CARDS.some((t) => t.id === c.id)).toBe(false);
    }
    const unlocked = new Set(chapter.lessons.flatMap((l) => l.unlocksCards ?? []));
    for (const id of ids) expect(unlocked.has(id), id).toBe(true);
  });

  it('référence uniquement des cartes existantes', () => {
    const all = new Set(ORCHESTRA_CARDS.map((c) => c.id));
    for (const l of chapter.lessons) {
      for (const id of l.unlocksCards ?? []) expect(all.has(id), `${l.id} -> ${id}`).toBe(true);
    }
  });
});
