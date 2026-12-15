import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../content';
import { hasPlacement, placementLesson, placementMaxErrors, placementPassed, placementSteps } from './placement';

describe('test de niveau', () => {
  const main = CHAPTERS.filter((c) => c.space === 'clavier' || c.space === 'ableton');
  it('chaque chapitre principal a un test assez fourni', () => {
    for (const ch of main) expect(hasPlacement(ch), ch.id).toBe(true);
  });
  it('ne garde que des étapes vérifiables, sans touches surlignées', () => {
    for (const ch of main) {
      const steps = placementSteps(ch);
      expect(steps.length).toBeLessThanOrEqual(10);
      for (const s of steps) {
        expect(['quiz', 'play']).toContain(s.kind);
        if (s.kind === 'play') expect(s.showTarget).toBe(false);
      }
    }
  });
  it('la leçon de test valide toutes les leçons du chapitre', () => {
    const ch = main[0];
    const l = placementLesson(ch);
    expect(l.placement?.lessonIds).toEqual(ch.lessons.map((x) => x.id));
    expect(l.steps[0].kind).toBe('text');
  });
  it('tolère environ une erreur sur quatre', () => {
    expect(placementMaxErrors(4)).toBe(1);
    expect(placementMaxErrors(10)).toBe(2);
    expect(placementPassed(2, 2)).toBe(true);
    expect(placementPassed(3, 2)).toBe(false);
  });
});
