// Test de niveau : un chapitre déjà connu peut être validé d'un coup en réussissant un petit test.
// Le test reprend des étapes vérifiables (quiz, notes à jouer) des leçons du chapitre, sans aide visuelle.
import type { Chapter, Lesson, Step } from '../content/types';

const SELF_CONTAINED = /^\s*(\*\*)?(joue(?!-)|trouve|plaque|monte|descends|construis)/i;

/** Étapes retenues pour le test : par leçon, le dernier quiz et la dernière note/accord à jouer « autonome ». */
export function placementSteps(ch: Chapter, max = 10): Step[] {
  const picked: Step[] = [];
  for (const l of ch.lessons) {
    const quiz = [...l.steps].reverse().find((s) => s.kind === 'quiz');
    const play = [...l.steps].reverse().find((s) => s.kind === 'play' && SELF_CONTAINED.test(s.instruction));
    if (quiz) picked.push(quiz);
    if (play && play.kind === 'play') picked.push({ ...play, showTarget: false });
  }
  if (picked.length <= max) return picked;
  // Échantillon régulier sur tout le chapitre (déterministe).
  return Array.from({ length: max }, (_, k) => picked[Math.floor((k * picked.length) / max)]);
}

/** Erreurs tolérées : environ une pour quatre questions, au moins une. */
export function placementMaxErrors(n: number): number {
  return Math.max(1, Math.floor(n / 4));
}

export function hasPlacement(ch: Chapter): boolean {
  return placementSteps(ch).length >= 4;
}

export function placementLesson(ch: Chapter): Lesson {
  const steps = placementSteps(ch);
  const maxErrors = placementMaxErrors(steps.length);
  const xp = ch.lessons.reduce((a, l) => a + l.xp, 0);
  return {
    id: `test-${ch.id}`,
    title: `Test de niveau : ${ch.title}`,
    summary: 'Valide tout le chapitre d’un coup si tu le connais déjà.',
    minutes: Math.max(3, Math.round(steps.length * 0.7)),
    xp,
    placement: { chapterId: ch.id, lessonIds: ch.lessons.map((l) => l.id), maxErrors },
    steps: [
      {
        kind: 'text',
        title: 'Tu connais déjà ce chapitre ?',
        body: `${steps.length} questions tirées des leçons de « ${ch.title} », **sans aide à l'écran** : les touches à jouer ne sont pas surlignées.\n\nJusqu'à **${maxErrors} erreur${maxErrors > 1 ? 's' : ''}**, tout le chapitre est validé (avec son XP et ses cartes de révision). Sinon, aucun souci : tu reprends les leçons normalement, rien n'est perdu.`,
      },
      ...steps,
    ],
  };
}

export function placementPassed(errors: number, maxErrors: number): boolean {
  return errors <= maxErrors;
}
