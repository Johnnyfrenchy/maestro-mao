// Registre central du contenu : ajouter ici chaque nouveau chapitre ou paquet de cartes.
import type { Chapter, Flashcard, Lesson } from './types';
import { abletonChapter1 } from './ableton/chapter1';
import { keyboardChapter1 } from './keyboard/chapter1';
import { SHORTCUTS } from './shortcuts';

export const CHAPTERS: Chapter[] = [abletonChapter1, keyboardChapter1];
export const CARDS: Flashcard[] = [...SHORTCUTS];

export function findLesson(id: string): { lesson: Lesson; chapter: Chapter } | null {
  for (const chapter of CHAPTERS) {
    const lesson = chapter.lessons.find((l) => l.id === id);
    if (lesson) return { lesson, chapter };
  }
  return null;
}

export function chaptersOf(space: Chapter['space']): Chapter[] {
  return CHAPTERS.filter((c) => c.space === space);
}

export function cardById(id: string): Flashcard | undefined {
  return CARDS.find((c) => c.id === id);
}
