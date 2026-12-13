// Fil de la séance du jour : mémorise où on en est et enchaîne leçons et révisions.
import { isDone } from './progress';
import type { SessionItem } from './session';
import type { SpaceId } from '../content/types';
import { localDayKey } from './dates';

const SS_KEY = 'maestro.session.v1';
const REVIEW_FLAG = 'maestro.session.review';
export interface Stored { date: string; items: SessionItem[]; index: number }
export const todayKey = () => localDayKey();

export function loadStored(): Stored | null {
  try {
    const s = JSON.parse(sessionStorage.getItem(SS_KEY) ?? 'null') as Stored | null;
    return s && s.date === todayKey() ? s : null;
  } catch { return null; }
}
export const saveStored = (s: Stored | null) => (s ? sessionStorage.setItem(SS_KEY, JSON.stringify(s)) : sessionStorage.removeItem(SS_KEY));

/** Avance au premier élément pas encore fait. */
export function skipDone(s: Stored): Stored {
  let i = s.index;
  while (i < s.items.length) {
    const it = s.items[i];
    if (it.kind === 'lesson' && isDone(it.lessonId)) i++; else break;
  }
  return { ...s, index: i };
}

export const lessonPath = (space: SpaceId, id: string) => `#/${space}/lecon/${id}`;

/** Si la leçon fait partie de la séance en cours : sa position et l'élément suivant. */
export function sessionContext(lessonId: string): { step: number; total: number; next: SessionItem | null } | null {
  const s = loadStored();
  if (!s) return null;
  const pos = s.items.findIndex((it) => it.kind === 'lesson' && it.lessonId === lessonId);
  if (pos < 0) return null;
  let j = pos + 1;
  while (j < s.items.length) { const it = s.items[j]; if (it.kind === 'lesson' && isDone(it.lessonId)) j++; else break; }
  return { step: pos + 1, total: s.items.length, next: s.items[j] ?? null };
}

/** Passe à l'élément suivant de la séance. Renvoie la route à ouvrir (accueil pour les révisions ou la fin). */
export function advanceAfter(lessonId: string): string {
  const s = loadStored();
  if (!s) return '/';
  const pos = s.items.findIndex((it) => it.kind === 'lesson' && it.lessonId === lessonId);
  const cur = skipDone({ ...s, index: Math.max(s.index, pos + 1) });
  saveStored(cur);
  const it = cur.items[cur.index];
  if (!it) { saveStored(null); return '/'; }
  if (it.kind === 'review') { sessionStorage.setItem(REVIEW_FLAG, '1'); return '/'; }
  return lessonPath(it.space, it.lessonId).slice(1);
}

/** L'accueil doit-il ouvrir directement les révisions de la séance ? */
export function takeReviewFlag(): boolean {
  const v = sessionStorage.getItem(REVIEW_FLAG) === '1';
  sessionStorage.removeItem(REVIEW_FLAG);
  return v;
}
