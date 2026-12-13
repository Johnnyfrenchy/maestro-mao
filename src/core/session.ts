// Séance du jour : logique pure (testable). 5 minutes par jour valent mieux que de longues séances ;
// on mélange les révisions de tous les espaces (entrelacement) puis on alterne les espaces pour les leçons.
import type { Chapter, SpaceId } from '../content/types';
import { CHAPTERS, CARDS } from '../content';
import { getState } from './storage';
import type { SrsCardState } from './srs';
import { localDayKey } from './dates';

export type SessionItem =
  | { kind: 'review'; cardIds: string[]; minutes: number }
  | { kind: 'lesson'; lessonId: string; space: SpaceId; minutes: number };

export interface SessionSource {
  chapters: Chapter[];
  /** Ids de toutes les cartes existantes (les cartes inconnues sont ignorées). */
  cardIds: string[];
  srs: Record<string, SrsCardState>;
  completed: Record<string, string>;
}

export const SECONDS_PER_CARD = 10;
export const REVIEW_SHARE = 0.4;
/** Leçon qui débloque les Terres de styles. */
export const ATELIER_GATE = 'kb-2-04';
const SPACE_ORDER: SpaceId[] = ['clavier', 'ableton', 'atelier'];

export function currentSource(): SessionSource {
  const s = getState();
  return { chapters: CHAPTERS, cardIds: CARDS.map((c) => c.id), srs: s.srs, completed: s.completed };
}

export function buildSession(minutes: number, now: Date = new Date(), src: SessionSource = currentSource()): SessionItem[] {
  const items: SessionItem[] = [];

  // 1) Révisions dues, les plus en retard d'abord, plafonnées à ~40 % du temps.
  const known = new Set(src.cardIds);
  const due = Object.keys(src.srs)
    .filter((id) => known.has(id) && new Date(src.srs[id].due) <= now)
    .sort((a, b) => new Date(src.srs[a].due).getTime() - new Date(src.srs[b].due).getTime());
  const maxCards = Math.max(1, Math.floor((minutes * 60 * REVIEW_SHARE) / SECONDS_PER_CARD));
  const picked = due.slice(0, maxCards);
  let reviewMinutes = 0;
  if (picked.length) {
    reviewMinutes = Math.max(1, Math.ceil((picked.length * SECONDS_PER_CARD) / 60));
    items.push({ kind: 'review', cardIds: picked, minutes: reviewMinutes });
  }

  // 2) Prochaine leçon non faite de chaque espace, en alternant les espaces.
  // L'espace Atelier (terres de styles) n'entre dans la séance qu'après la leçon 4 d'Harmonie.
  const atelierOpen = !!src.completed[ATELIER_GATE];
  const queues = SPACE_ORDER.filter((space) => space !== 'atelier' || atelierOpen).map((space) => ({
    space,
    lessons: src.chapters.filter((c) => c.space === space).flatMap((c) => c.lessons).filter((l) => !src.completed[l.id]),
  })).filter((q) => q.lessons.length);

  let budget = minutes - reviewMinutes;
  let lessonCount = 0;
  let progress = true;
  while (progress) {
    progress = false;
    for (const q of queues) {
      const next = q.lessons[0];
      if (!next) continue;
      // Prérequis dans un autre espace pas encore faits (ni prévus plus tôt dans cette séance) : cet espace attend.
      const planned = new Set(items.flatMap((x) => (x.kind === 'lesson' ? [x.lessonId] : [])));
      if (next.requires?.some((r) => !src.completed[r] && !planned.has(r))) continue;
      const fits = next.minutes <= budget;
      const forced = lessonCount === 0 && picked.length === 0;
      if (fits || forced) {
        q.lessons.shift();
        budget -= next.minutes;
        lessonCount++;
        items.push({ kind: 'lesson', lessonId: next.id, space: q.space, minutes: next.minutes });
        progress = true;
      } else {
        q.lessons.length = 0; // ne rien sauter dans un espace : l'ordre pédagogique compte
      }
    }
  }
  return items;
}

export function sessionTotalMinutes(items: SessionItem[]): number {
  return items.reduce((n, i) => n + i.minutes, 0);
}

const dayKey = (d: Date) => localDayKey(d);

/**
 * Série de jours avec joker : un jour manqué par semaine (fenêtre glissante de 7 jours)
 * ne casse pas la série. Seuls les jours pratiqués comptent dans le total.
 */
export function streakWithJoker(practice: Record<string, number>, now: Date = new Date()): { days: number; jokerUsed: boolean } {
  const d = new Date(now);
  if (!practice[dayKey(d)]) d.setDate(d.getDate() - 1); // la journée en cours n'est pas encore perdue
  let days = 0;
  let lastJoker = -99;
  let jokerUsed = false;
  for (let i = 0; i < 400; i++) {
    if (practice[dayKey(d)]) {
      days++;
    } else if (i - lastJoker >= 7) {
      lastJoker = i;
      // un joker en bout de série ne sert à rien : on vérifie que la veille a de la pratique
      const prev = new Date(d);
      prev.setDate(prev.getDate() - 1);
      if (!practice[dayKey(prev)]) break;
      jokerUsed = true;
    } else break;
    d.setDate(d.getDate() - 1);
  }
  return { days, jokerUsed };
}
