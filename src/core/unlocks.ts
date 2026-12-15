// Cartes débloquées par les leçons faites : ajoutées aux révisions (première vue = « Bien »).
import { CHAPTERS } from '../content';
import { PRACTICE_UNLOCKS } from '../content/practiceCards';
import { getState } from './storage';
import { review, Rating } from './srs';

export function cardsUnlockedBy(lessonId: string): string[] {
  const lesson = CHAPTERS.flatMap((c) => c.lessons).find((l) => l.id === lessonId);
  return [...(lesson?.unlocksCards ?? []), ...(PRACTICE_UNLOCKS[lessonId] ?? [])];
}

/** Ajoute les cartes de `lessonIds` (par défaut : toutes les leçons faites) qui ne sont pas encore dans les révisions. */
export function syncUnlockedCards(lessonIds: string[] = Object.keys(getState().completed)): number {
  let n = 0;
  for (const id of lessonIds) {
    for (const card of cardsUnlockedBy(id)) {
      if (!getState().srs[card]) { review(card, Rating.Good); n++; }
    }
  }
  return n;
}
