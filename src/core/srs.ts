// Révisions espacées (FSRS). Une carte = n'importe quelle notion à retenir :
// un raccourci, un accord à reconnaître, une notion de théorie…
import { createEmptyCard, fsrs, Rating, type Card, type Grade } from 'ts-fsrs';
import { getState, updateState } from './storage';

export type SrsCardState = Omit<Card, 'due' | 'last_review'> & { due: string; last_review?: string };
export { Rating };
export type SrsGrade = Grade;

const scheduler = fsrs({ enable_fuzz: true, request_retention: 0.9 });

function toCard(s: SrsCardState): Card {
  return { ...s, due: new Date(s.due), last_review: s.last_review ? new Date(s.last_review) : undefined } as Card;
}

function fromCard(c: Card): SrsCardState {
  return { ...c, due: c.due.toISOString(), last_review: c.last_review ? c.last_review.toISOString() : undefined } as SrsCardState;
}

/** Enregistre une réponse pour la carte `id` (créée si besoin). */
export function review(id: string, grade: Grade, now = new Date()) {
  updateState((s) => {
    const card = s.srs[id] ? toCard(s.srs[id]) : createEmptyCard(now);
    s.srs[id] = fromCard(scheduler.next(card, now, grade).card);
  });
}

/** Parmi `ids`, celles à réviser maintenant (déjà vues et échues), les plus en retard d'abord. */
export function dueIds(ids: string[], now = new Date()): string[] {
  const srs = getState().srs;
  return ids
    .filter((id) => srs[id] && new Date(srs[id].due) <= now)
    .sort((a, b) => new Date(srs[a].due).getTime() - new Date(srs[b].due).getTime());
}

/** Parmi `ids`, celles jamais vues. */
export function newIds(ids: string[]): string[] {
  const srs = getState().srs;
  return ids.filter((id) => !srs[id]);
}

export function totalDue(now = new Date()): number {
  return Object.values(getState().srs).filter((c) => new Date(c.due) <= now).length;
}
