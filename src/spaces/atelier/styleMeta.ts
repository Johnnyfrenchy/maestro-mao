// Métadonnées partagées des régions de style (V4) : icône, couleur, lien avec les styles de l'assistant de composition.
import { Clapperboard, Coffee, Disc3, Flame, Guitar, Heart, Moon, Music, Orbit, Star, Sun, Sunset, Wine, Zap } from 'lucide-preact';
import type { LucideIcon } from 'lucide-preact';
import { STYLE_REGIONS } from '../../content';
import { styleById } from '../../core/compose';
import { isDone } from '../../core/progress';
import { ATELIER_GATE } from '../../core/session';

export const ICONS: Record<string, LucideIcon> = { epic: Flame, electro: Orbit, house: Disc3, glitch: Zap, jazz: Wine, indie: Sun, film: Clapperboard, synthwave: Sunset, lofi: Coffee, rnb: Heart, pop: Star, rock: Guitar, blues: Moon };

/** Chapitre de style (st-epic…) → id de style de l'assistant (epic…). */
export const COMPOSE_STYLE: Record<string, string> = {
  'st-epic': 'epic', 'st-orchelectro': 'electro', 'st-house': 'house', 'st-glitch': 'glitch', 'st-jazz': 'jazz', 'st-indie': 'indie',
};

const PRESELECT_KEY = 'maestro.atelier.style';
export const preselectStyle = (chapterStyle: string) => {
  const id = COMPOSE_STYLE[chapterStyle];
  if (id) sessionStorage.setItem(PRESELECT_KEY, id); else sessionStorage.removeItem(PRESELECT_KEY);
};
export const takePreselectedStyle = (): string | null => {
  const v = sessionStorage.getItem(PRESELECT_KEY);
  sessionStorage.removeItem(PRESELECT_KEY);
  return v && COMPOSE_STYLE && Object.values(COMPOSE_STYLE).includes(v) ? v : null;
};

export function regionLook(chapterId: string): { color: string; Icon: LucideIcon } {
  const sid = COMPOSE_STYLE[chapterId];
  return sid ? { color: styleById(sid).color, Icon: ICONS[sid] ?? Music } : { color: 'var(--atelier)', Icon: Music };
}

export const regionDone = (chapterId: string) => (STYLE_REGIONS.find((c) => c.id === chapterId)?.lessons ?? []).filter((l) => isDone(l.id)).length;
export const regionsUnlocked = () => isDone(ATELIER_GATE);
