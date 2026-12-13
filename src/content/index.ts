// Registre central du contenu : ajouter ici chaque nouveau chapitre ou paquet de cartes.
import type { Chapter, Flashcard, Lesson } from './types';
import { abletonChapter1 } from './ableton/chapter1';
import { keyboardChapter1 } from './keyboard/chapter1';
import { keyboardChapter2 } from './keyboard/chapter2';
import { keyboardChapter3 } from './keyboard/chapter3';
import { THEORY_CARDS } from './theoryCards';
import { SHORTCUTS } from './shortcuts';

export const CHAPTERS: Chapter[] = [abletonChapter1, keyboardChapter1, keyboardChapter2, keyboardChapter3];
export const CARDS: Flashcard[] = [...SHORTCUTS, ...THEORY_CARDS];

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
