import { describe, expect, it } from 'vitest';
import { Rating } from 'ts-fsrs';
import { gradePlay } from './TaskCard';
import { CARDS } from '../content';
import { PRACTICE_UNLOCKS } from '../content/practiceCards';
import { CHAPTERS } from '../content';

describe('cartes Jouer / Entendre', () => {
  it('note FSRS selon la réponse', () => {
    expect(gradePlay(0, 2, false)).toBe(Rating.Easy);
    expect(gradePlay(0, 10, false)).toBe(Rating.Good);
    expect(gradePlay(2, 3, false)).toBe(Rating.Hard);
    expect(gradePlay(0, 3, true)).toBe(Rating.Again);
  });
  it('les déblocages pointent vers des cartes et des leçons existantes', () => {
    const ids = new Set(CARDS.map((c) => c.id));
    const lessons = new Set(CHAPTERS.flatMap((c) => c.lessons.map((l) => l.id)));
    for (const [lesson, cards] of Object.entries(PRACTICE_UNLOCKS)) {
      expect(lessons.has(lesson), lesson).toBe(true);
      cards.forEach((c) => expect(ids.has(c), c).toBe(true));
    }
  });
});
