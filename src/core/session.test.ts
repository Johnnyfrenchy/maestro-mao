import { describe, expect, it } from 'vitest';
import { buildSession, streakWithJoker, type SessionSource } from './session';
import type { Chapter } from '../content/types';

const lesson = (id: string, minutes: number) => ({ id, title: id, summary: '', minutes, xp: 30, steps: [] });
const chapters: Chapter[] = [
  { id: 'k', space: 'clavier', title: '', subtitle: '', lessons: [lesson('k1', 5), lesson('k2', 5), lesson('k3', 10)] },
  { id: 'a', space: 'ableton', title: '', subtitle: '', lessons: [lesson('a1', 8), lesson('a2', 8)] },
  { id: 's', space: 'atelier', title: '', subtitle: '', lessons: [lesson('s1', 5)] },
];
const now = new Date('2026-03-10T10:00:00Z');
const card = (due: string) => ({ due } as never);
const base = (over: Partial<SessionSource> = {}): SessionSource => ({ chapters, cardIds: ['c1', 'c2', 'c3'], srs: {}, completed: {}, ...over });

describe('buildSession', () => {
  it('alterne les espaces et respecte le temps', () => {
    const s = buildSession(15, now, base());
    expect(s.map((i) => (i.kind === 'lesson' ? i.lessonId : 'R'))).toEqual(['k1', 'a1']);
  });
  it('propose au moins une leçon en mode 5 min même si elle dépasse', () => {
    const s = buildSession(5, now, base({ chapters: [{ ...chapters[1] }] }));
    expect(s).toHaveLength(1);
    expect(s[0]).toMatchObject({ kind: 'lesson', lessonId: 'a1' });
  });
  it('saute les leçons faites', () => {
    const s = buildSession(45, now, base({ completed: { k1: 'x', a1: 'x' } }));
    expect(s.map((i) => (i.kind === 'lesson' ? i.lessonId : ''))).toEqual(['k2', 'a2', 'k3']);
  });
  it('met les révisions dues en premier et plafonne à 40 %', () => {
    const srs = { c1: card('2026-03-09T00:00:00Z'), c2: card('2026-03-01T00:00:00Z'), c3: card('2027-01-01T00:00:00Z'), zz: card('2026-03-01T00:00:00Z') };
    const s = buildSession(5, now, base({ srs }));
    expect(s[0]).toMatchObject({ kind: 'review', cardIds: ['c2', 'c1'] });
    expect(s.filter((i) => i.kind === 'lesson')).toHaveLength(0); // pas de leçon forcée avec des révisions
    const many = Object.fromEntries(Array.from({ length: 50 }, (_, i) => [`c${i}`, card('2026-03-01T00:00:00Z')]));
    const r = buildSession(5, now, base({ srs: many, cardIds: Object.keys(many) }));
    expect((r[0] as { cardIds: string[] }).cardIds).toHaveLength(12);
  });
});

describe('buildSession : Atelier', () => {
  it('exclut les leçons de l\'atelier tant que kb-2-04 n\'est pas faite', () => {
    const s = buildSession(45, now, base());
    expect(s.some((i) => i.kind === 'lesson' && i.space === 'atelier')).toBe(false);
  });
  it('les inclut une fois kb-2-04 faite', () => {
    const s = buildSession(45, now, base({ completed: { 'kb-2-04': '2026-03-01T00:00:00Z' } }));
    expect(s.some((i) => i.kind === 'lesson' && i.lessonId === 's1')).toBe(true);
  });
});

describe('streakWithJoker', () => {
  const p = (...days: string[]) => Object.fromEntries(days.map((d) => [d, 10]));
  it('série simple', () => {
    expect(streakWithJoker(p('2026-03-10', '2026-03-09', '2026-03-08'), now).days).toBe(3);
  });
  it('un jour manqué est pardonné', () => {
    const r = streakWithJoker(p('2026-03-10', '2026-03-08', '2026-03-07'), now);
    expect(r).toEqual({ days: 3, jokerUsed: true });
  });
  it('deux jours manqués dans la semaine cassent la série', () => {
    expect(streakWithJoker(p('2026-03-10', '2026-03-08', '2026-03-06'), now).days).toBe(2);
  });
  it('rien = 0', () => {
    expect(streakWithJoker({}, now).days).toBe(0);
  });
});

describe('buildSession : prérequis entre espaces', () => {
  const ch: Chapter[] = [
    { id: 'k', space: 'clavier', title: '', subtitle: '', lessons: [lesson('k1', 5), lesson('k2', 5)] },
    { id: 'a', space: 'ableton', title: '', subtitle: '', lessons: [{ ...lesson('a1', 5), requires: ['k2'] }] },
  ];
  it('attend que la leçon de clavier requise soit faite ou prévue avant', () => {
    expect(buildSession(10, now, base({ chapters: ch })).map((i) => (i.kind === 'lesson' ? i.lessonId : ''))).toEqual(['k1', 'k2']);
    expect(buildSession(45, now, base({ chapters: ch })).map((i) => (i.kind === 'lesson' ? i.lessonId : ''))).toEqual(['k1', 'k2', 'a1']);
    expect(buildSession(45, now, base({ chapters: ch, completed: { k1: 'x', k2: 'x' } })).map((i) => (i.kind === 'lesson' ? i.lessonId : ''))).toEqual(['a1']);
  });
});
