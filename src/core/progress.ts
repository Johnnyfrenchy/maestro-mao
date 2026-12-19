// Aventure : XP, rangs, leçons terminées, jours de pratique.
import { getState, updateState, type AppState } from './storage';
import { CHAPTERS, MISSIONS } from '../content';
import { localDayKey } from './dates';

export interface RankGoal { label: string; done: boolean; /** Progression chiffrée, ex. « 12/20 » */ detail?: string }
export interface Rank { id: string; name: string; motto: string; /** Ce qu'il faut savoir faire pour l'obtenir (rien pour le premier). */ goals: string }

// Un rang se gagne par la maîtrise, pas par l'XP : chapitres finis, cartes solides en mémoire,
// missions de compositeur réussies. L'XP reste une jauge secondaire.
export const RANKS: Rank[] = [
  { id: 'apprenti', name: 'Apprenti', motto: 'Tu découvres l\'atelier et tes outils.', goals: 'Le début du voyage.' },
  { id: 'copiste', name: 'Copiste', motto: 'Tu sais reproduire ce que tu entends et ce que tu lis.', goals: 'Découvrir Live et le clavier, 15 cartes solides.' },
  { id: 'arrangeur', name: 'Arrangeur', motto: 'Tu construis des morceaux entiers dans Live.', goals: 'MIDI, accords, arrangement, un premier export, une mission.' },
  { id: 'compositeur', name: 'Compositeur', motto: 'Tes idées deviennent des morceaux qui tiennent debout.', goals: 'Mélodie, finir tes morceaux, trois missions dont un thème épique.' },
  { id: 'maestro', name: 'Maestro', motto: 'Tu diriges l\'orchestre, de l\'idée au mix.', goals: 'Orchestration, couleurs harmoniques, six missions, 150 cartes solides.' },
];

/** Une carte est « solide » quand FSRS estime que tu t'en souviens au moins une semaine. */
const SOLID_DAYS = 7;
export function solidCards(s: AppState = getState()): number {
  return Object.values(s.srs).filter((c) => (c.stability ?? 0) >= SOLID_DAYS).length;
}

function chapterGoal(s: AppState, chapterId: string): RankGoal {
  const ch = CHAPTERS.find((c) => c.id === chapterId);
  const total = ch?.lessons.length ?? 0;
  const done = ch ? ch.lessons.filter((l) => s.completed[l.id]).length : 0;
  return { label: `Chapitre « ${ch?.title ?? chapterId} »`, done: total > 0 && done >= total, detail: `${done}/${total}` };
}
function cardsGoal(s: AppState, n: number): RankGoal {
  const k = solidCards(s);
  return { label: `${n} cartes solides en mémoire`, done: k >= n, detail: `${Math.min(k, n)}/${n}` };
}
function missionsGoal(s: AppState, n: number, must?: string): RankGoal[] {
  const k = MISSIONS.filter((m) => s.completed[m.id]).length;
  const out: RankGoal[] = [{ label: n > 1 ? `${n} missions de compositeur réussies` : 'Une mission de compositeur réussie', done: k >= n, detail: `${Math.min(k, n)}/${n}` }];
  if (must) { const m = MISSIONS.find((x) => x.id === must); out.push({ label: `Mission « ${m?.title ?? must} »`, done: !!s.completed[must] }); }
  return out;
}
function lessonGoal(s: AppState, id: string, label: string): RankGoal {
  return { label, done: !!s.completed[id] };
}

/** Objectifs à remplir pour obtenir le rang `rankId`. */
export function goalsFor(rankId: string, s: AppState = getState()): RankGoal[] {
  switch (rankId) {
    case 'copiste': return [chapterGoal(s, 'ab-1'), chapterGoal(s, 'kb-1'), cardsGoal(s, 15)];
    case 'arrangeur': return [chapterGoal(s, 'ab-2'), chapterGoal(s, 'kb-2'), lessonGoal(s, 'ab-3-10', 'Exporter un premier morceau (leçon « ' + (CHAPTERS.flatMap((c) => c.lessons).find((l) => l.id === 'ab-3-10')?.title ?? 'export') + ' »)'), ...missionsGoal(s, 1), cardsGoal(s, 40)];
    case 'compositeur': return [chapterGoal(s, 'kb-mel'), chapterGoal(s, 'ab-3'), chapterGoal(s, 'ab-4'), ...missionsGoal(s, 3, 'mi-epic-theme'), cardsGoal(s, 80)];
    case 'maestro': return [chapterGoal(s, 'ab-or'), chapterGoal(s, 'kb-3'), ...missionsGoal(s, 6), cardsGoal(s, 150)];
    default: return [];
  }
}

/** Rang actuel : le plus haut dont tous les objectifs (et ceux des rangs d'avant) sont remplis. */
export function rankOf(s: AppState = getState()): Rank {
  let current = RANKS[0];
  for (const r of RANKS.slice(1)) {
    if (goalsFor(r.id, s).every((g) => g.done)) current = r; else break;
  }
  return current;
}

export function nextRankOf(s: AppState = getState()): Rank | null {
  const i = RANKS.findIndex((r) => r.id === rankOf(s).id);
  return RANKS[i + 1] ?? null;
}

/** Part des objectifs du rang suivant déjà remplis (0..100). */
export function nextRankProgress(s: AppState = getState()): number {
  const next = nextRankOf(s);
  if (!next) return 100;
  const g = goalsFor(next.id, s);
  return g.length ? Math.round((g.filter((x) => x.done).length / g.length) * 100) : 100;
}

export function isDone(id: string): boolean {
  return !!getState().completed[id];
}

const today = () => localDayKey();

/** Marque une leçon/un exercice comme terminé et donne l'XP (une seule fois par id). */
export function complete(id: string, xp: number) {
  updateState((s) => {
    if (!s.completed[id]) {
      s.completed[id] = new Date().toISOString();
      s.xp += xp;
    }
  });
}

/** XP de pratique (révisions, exercices refaits) : donnée à chaque fois. */
export function addXp(xp: number) {
  updateState((s) => {
    s.xp += xp;
  });
}

export function logPractice(minutes: number) {
  updateState((s) => {
    s.practice[today()] = (s.practice[today()] ?? 0) + minutes;
  });
}

/** Série de jours consécutifs avec de la pratique (aujourd'hui ou hier compris). */
export function streak(): number {
  const days = getState().practice;
  let n = 0;
  const d = new Date();
  if (!days[today()]) d.setDate(d.getDate() - 1);
  while (days[localDayKey(d)]) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
