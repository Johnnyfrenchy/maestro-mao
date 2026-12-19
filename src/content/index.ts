// Registre central du contenu : ajouter ici chaque nouveau chapitre ou paquet de cartes.
import type { Chapter, Flashcard, Lesson } from './types';
import { abletonChapter1 } from './ableton/chapter1';
import { keyboardChapter1 } from './keyboard/chapter1';
import { keyboardChapter2 } from './keyboard/chapter2';
import { keyboardChapterMelody } from './keyboard/melody';
import { keyboardChapter3 } from './keyboard/chapter3';
import { THEORY_CARDS } from './theoryCards';
import { SHORTCUTS } from './shortcuts';
import { abletonChapter2 } from './ableton/chapter2';
import { abletonChapter3 } from './ableton/chapter3';
import { abletonChapter4 } from './ableton/chapter4';
import { abletonChapterOrchestration } from './ableton/orchestration';
import { ORCHESTRA_CARDS } from './orchestraCards';
import { SHORTCUTS_2 } from './ableton/shortcuts2';
import { SHORTCUTS_3 } from './ableton/shortcuts3';
import { MIX_CARDS } from './mixCards';
import { PRACTICE_CARDS } from './practiceCards';
import { STYLE_REGIONS } from './styles/regions';
export { MISSIONS, type Mission } from './styles/missions';
export { STYLE_REGIONS };

export const CHAPTERS: Chapter[] = [abletonChapter1, abletonChapter2, abletonChapter3, abletonChapterOrchestration, abletonChapter4, keyboardChapter1, keyboardChapter2, keyboardChapterMelody, keyboardChapter3, ...STYLE_REGIONS];
export const CARDS: Flashcard[] = [...SHORTCUTS, ...SHORTCUTS_2, ...SHORTCUTS_3, ...THEORY_CARDS, ...MIX_CARDS, ...ORCHESTRA_CARDS, ...PRACTICE_CARDS];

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
