// Chemin de leçons vertical en zigzag (façon applis d'apprentissage). Partagé par Ableton et Clavier.
// La logique de déblocage reste chez l'appelant : on reçoit `unlocked` et `currentIds`.
import { useEffect, useState } from 'preact/hooks';
import { Check, Clock, Gem, GraduationCap, Lock, Play, Star } from 'lucide-preact';
import type { Chapter, Lesson } from '../content/types';
import { isDone } from '../core/progress';
import { hasPlacement } from '../core/placement';
import { navigate } from '../router';
import './path.css';

const OFFSETS = [0, 52, 84, 52, 0, -52, -84, -52];

export function LessonPath({ space, route, chapters, unlocked, currentIds, color, lockReason, placement }: {
  space: 'ableton' | 'clavier' | 'atelier';
  /** Couleur propre (ex. une région de style) ; sinon celle de l'espace. */
  color?: string;
  route: string;
  chapters: Chapter[];
  unlocked: (lessonId: string) => boolean;
  currentIds: Set<string>;
  /** Message affiché sur une leçon verrouillée (sinon : « termine la leçon précédente »). */
  lockReason?: (lessonId: string) => string | null;
  /** Propose un test de niveau sur le premier chapitre pas encore terminé. */
  placement?: boolean;
}) {
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null); };
    const onDown = (e: PointerEvent) => { if (!(e.target as HTMLElement).closest('.lp-slot')) setOpen(null); };
    addEventListener('keydown', onKey);
    addEventListener('pointerdown', onDown);
    return () => { removeEventListener('keydown', onKey); removeEventListener('pointerdown', onDown); };
  }, [open]);

  const go = (l: Lesson) => navigate(`/${route}/lecon/${l.id}`);

  return (
    <div class={`lp lp-${space}`} style={color ? ({ '--c': color, '--c-dark': `color-mix(in srgb, ${color} 72%, #000)`, '--c-soft': `color-mix(in srgb, ${color} 12%, #fff)` } as never) : undefined}>
      {chapters.map((ch, ci) => {
        const doneCount = ch.lessons.filter((l) => isDone(l.id)).length;
        const firstOpen = chapters.find((c) => c.lessons.some((l) => !isDone(l.id)))?.id === ch.id;
        const showTest = placement && firstOpen && hasPlacement(ch);
        return (
          <section key={ch.id} class="lp-chapter">
            <header class="lp-banner">
              <div class="lp-banner-text">
                <span class="lp-banner-kicker">Chapitre {ci + 1}</span>
                <h2>{ch.title}</h2>
                <p>{ch.subtitle}</p>
                {showTest && (
                  <button class="lp-test" onClick={() => navigate(`/${route}/test/${ch.id}`)} title="Un petit test sans aide : réussi, tout le chapitre est validé.">
                    <GraduationCap size={15} /> Je connais déjà : test de niveau
                  </button>
                )}
              </div>
              <div class="lp-banner-count">
                <strong>{doneCount}</strong><span>/ {ch.lessons.length}</span>
                <small>leçons</small>
              </div>
            </header>
            <ol class="lp-track">
              {ch.lessons.map((l, i) => {
                const done = isDone(l.id);
                const isOpen = unlocked(l.id);
                const current = currentIds.has(l.id) && !done;
                const state = done ? 'done' : current ? 'current' : isOpen ? 'open' : 'locked';
                const off = OFFSETS[i % OFFSETS.length];
                const popOpen = open === l.id;
                return (
                  <li key={l.id} class="lp-slot" style={{ '--off': `${off}px` } as never}>
                    <div class="lp-node-wrap">
                      {current && <span class="lp-bubble" aria-hidden="true">Commencer</span>}
                      {current && <span class="lp-ring" aria-hidden="true" />}
                      <button
                        class={`lp-node ${state}`}
                        aria-haspopup="dialog"
                        aria-expanded={popOpen}
                        aria-label={`${i + 1}. ${l.title}${done ? ', terminée' : state === 'locked' ? ', verrouillée' : ''}`}
                        onClick={() => setOpen(popOpen ? null : l.id)}
                      >
                        {done ? <Check size={32} strokeWidth={3.5} /> : state === 'locked' ? <Lock size={26} strokeWidth={2.6} /> : current ? <Play size={28} fill="currentColor" strokeWidth={2} /> : <span class="lp-num">{i + 1}</span>}
                      </button>
                      {popOpen && (
                        <div class="lp-pop" role="dialog" aria-label={l.title}>
                          <span class="lp-pop-arrow" />
                          <h3>{l.title}</h3>
                          <p class="muted small">{l.summary}</p>
                          <div class="lp-pop-meta">
                            <span><Clock size={15} /> {l.minutes} min</span>
                            <span class="gold"><Gem size={15} fill="currentColor" /> {l.xp} XP</span>
                            {done && <span class="ok"><Star size={15} fill="currentColor" /> Terminée</span>}
                          </div>
                          {isOpen ? (
                            <button class={`btn ${space === 'ableton' ? 'btn-ableton' : space === 'atelier' ? 'btn-atelier' : 'btn-keys'}`} style={{ width: '100%' }} autofocus onClick={() => go(l)}>
                              {done ? 'Revoir' : 'C’est parti'}
                            </button>
                          ) : (
                            <div class="lp-pop-lock"><Lock size={15} /> {lockReason?.(l.id) ?? 'Termine la leçon précédente pour l\'ouvrir.'}</div>
                          )}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
