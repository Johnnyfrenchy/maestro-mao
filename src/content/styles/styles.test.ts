import { describe, expect, it } from 'vitest';
import { STYLE_REGIONS } from './regions';
import { MISSIONS } from './missions';

const lessons = STYLE_REGIONS.flatMap((c) => c.lessons);

describe('contenu des régions de style', () => {
  it('6 chapitres de 4 leçons dans l\'atelier', () => {
    expect(STYLE_REGIONS).toHaveLength(6);
    for (const c of STYLE_REGIONS) {
      expect(c.space).toBe('atelier');
      expect(c.lessons).toHaveLength(4);
    }
  });

  it('ids de chapitres et de leçons uniques', () => {
    const ids = [...STYLE_REGIONS.map((c) => c.id), ...lessons.map((l) => l.id)];
    expect(new Set(ids).size).toBe(ids.length);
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

  it('chaque leçon ADN contient un quiz', () => {
    for (const c of STYLE_REGIONS) expect(c.lessons[0].steps.some((s) => s.kind === 'quiz'), c.id).toBe(true);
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

  it('les liens sont en https', () => {
    for (const l of lessons) for (const s of l.steps) if (s.kind === 'link') expect(s.url.startsWith('https://'), l.id).toBe(true);
  });

  it('missions : ids uniques, 4 imposées, 5 libres dont l\'atelier IA', () => {
    const ids = MISSIONS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(MISSIONS.filter((m) => m.imposed)).toHaveLength(4);
    expect(MISSIONS.filter((m) => !m.imposed)).toHaveLength(5);
    expect(MISSIONS.some((m) => m.style === 'atelier-ia')).toBe(true);
    for (const m of MISSIONS) expect(m.constraints.length, m.id).toBeGreaterThan(0);
  });
});
