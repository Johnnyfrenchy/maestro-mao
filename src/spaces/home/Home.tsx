import { useState } from 'preact/hooks';
import { Flashcards } from '../../components/Flashcards';
import { useAppState } from '../../core/hooks';
import { RANKS, isDone, nextRank, rankFor } from '../../core/progress';
import { buildSession, sessionTotalMinutes, streakWithJoker, type SessionItem } from '../../core/session';
import { totalDue } from '../../core/srs';
import { updateState } from '../../core/storage';
import { CHAPTERS, findLesson } from '../../content';
import { navigate } from '../../router';
import type { SpaceId } from '../../content/types';
import { AdventureMap } from './AdventureMap';
import './home.css';

const SS_KEY = 'maestro.session.v1';
interface Stored { date: string; items: SessionItem[]; index: number }
const todayKey = () => new Date().toISOString().slice(0, 10);

function loadStored(): Stored | null {
  try {
    const s = JSON.parse(sessionStorage.getItem(SS_KEY) ?? 'null') as Stored | null;
    return s && s.date === todayKey() ? s : null;
  } catch { return null; }
}
const saveStored = (s: Stored | null) => (s ? sessionStorage.setItem(SS_KEY, JSON.stringify(s)) : sessionStorage.removeItem(SS_KEY));

/** Avance au premier élément pas encore fait. */
function skipDone(s: Stored): Stored {
  let i = s.index;
  while (i < s.items.length) {
    const it = s.items[i];
    if (it.kind === 'lesson' && isDone(it.lessonId)) i++; else break;
  }
  return { ...s, index: i };
}

const lessonPath = (space: SpaceId, id: string) => `#/${space === 'ableton' ? 'ableton' : 'clavier'}/lecon/${id}`;

function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return 'Une petite nuit musicale';
  if (h < 12) return 'Bonjour';
  if (h < 18) return 'Bon après-midi';
  return 'Bonsoir';
}

export function Home() {
  const state = useAppState();
  const [stored, setStored] = useState<Stored | null>(() => { const s = loadStored(); return s ? skipDone(s) : null; });
  const [reviewing, setReviewing] = useState(false);

  const minutes = state.settings.sessionMinutes;
  const rank = rankFor(state.xp);
  const next = nextRank(state.xp);
  const pct = next ? Math.round(((state.xp - rank.minXp) / (next.minXp - rank.minXp)) * 100) : 100;
  const { days, jokerUsed } = streakWithJoker(state.practice);
  const planned = buildSession(minutes);
  const allLessons = CHAPTERS.flatMap((c) => c.lessons);
  const doneCount = allLessons.filter((l) => state.completed[l.id]).length;
  const weekMinutes = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - i);
    return state.practice[d.toISOString().slice(0, 10)] ?? 0;
  }).reduce((a, b) => a + b, 0);

  const activeStored = stored && stored.index < stored.items.length ? stored : null;

  /** Lance l'élément d'indice `index` de la séance `s`. */
  const run = (s: Stored) => {
    const cur = skipDone(s);
    saveStored(cur);
    setStored(cur);
    const it = cur.items[cur.index];
    if (!it) { setReviewing(false); saveStored(null); setStored(null); return; }
    if (it.kind === 'review') setReviewing(true);
    else { setReviewing(false); navigate(lessonPath(it.space, it.lessonId).slice(1)); }
  };
  const start = () => run({ date: todayKey(), items: planned, index: 0 });
  const onReviewDone = () => { if (stored) run({ ...stored, index: stored.index + 1 }); };
  const setMinutes = (m: 5 | 15 | 45) => updateState((s) => { s.settings.sessionMinutes = m; });

  const current = activeStored?.items[activeStored.index];
  if (reviewing && current?.kind === 'review') {
    return (
      <div class="home">
        <button class="btn" onClick={() => setReviewing(false)}>← Retour à l'accueil</button>
        <Flashcards cardIds={current.cardIds} allowNew={0} title="Révisions du jour" onDone={onReviewDone} />
      </div>
    );
  }

  const label = (it: SessionItem) => it.kind === 'review'
    ? `Révisions : ${it.cardIds.length} carte${it.cardIds.length > 1 ? 's' : ''}`
    : findLesson(it.lessonId)?.lesson.title ?? it.lessonId;
  const shown = activeStored ? activeStored.items : planned;

  return (
    <div class="home">
      <header class="home-hero card">
        <div class="home-hero-main">
          <h1>{greeting()} Loïc !</h1>
          <div class="home-rank">
            <span class="home-rank-name">{rank.name}</span>
            <span class="muted"> · {rank.motto}</span>
          </div>
          <div class="progress home-xp" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><div style={{ width: `${pct}%` }} /></div>
          <div class="small muted">{next ? `${state.xp} / ${next.minXp} XP vers ${next.name}` : `${state.xp} XP · rang maximal, bravo Maestro`}</div>
        </div>
        <div class="home-streak" title="Un jour manqué par semaine ne casse pas ta série (joker).">
          <div class="home-streak-n">{days}</div>
          <div class="small muted">jour{days > 1 ? 's' : ''} de suite</div>
          <div class="small">{jokerUsed ? 'Joker utilisé cette semaine' : 'Joker dispo'}</div>
        </div>
      </header>

      <section class="card home-session">
        <div class="row home-session-head">
          <h2>Séance du jour</h2>
          <div class="row" role="group" aria-label="Durée de la séance">
            {([5, 15, 45] as const).map((m) => (
              <button key={m} class={`chip ${minutes === m ? 'selected' : ''}`} onClick={() => setMinutes(m)}>{m} min</button>
            ))}
          </div>
        </div>
        <p class="muted small">
          {minutes === 5 ? 'Cinq minutes, c\'est déjà gagné : mieux vaut un peu chaque jour que beaucoup une fois.' : minutes === 15 ? 'Le bon rythme pour avancer sans forcer.' : 'Grosse séance : pense à faire une pause au milieu.'}
        </p>
        {shown.length === 0 ? (
          <p>Tout est à jour. Va jouer un peu au clavier, ça compte aussi.</p>
        ) : (
          <ol class="home-items">
            {shown.map((it, i) => {
              const done = activeStored ? i < activeStored.index || (it.kind === 'lesson' && isDone(it.lessonId)) : false;
              return (
                <li key={i} class={`${it.kind} ${done ? 'done' : ''}`}>
                  <span class="home-item-dot" style={{ background: it.kind === 'review' ? 'var(--accent)' : it.space === 'ableton' ? 'var(--ableton)' : 'var(--keys)' }} />
                  <span class="home-item-title">{label(it)}</span>
                  <span class="muted small">{it.minutes} min</span>
                </li>
              );
            })}
          </ol>
        )}
        <div class="row">
          {activeStored ? (
            <>
              <button class="btn btn-primary" onClick={() => run(activeStored)}>Reprendre la séance</button>
              <button class="btn" onClick={() => { saveStored(null); setStored(null); }}>Recommencer à zéro</button>
            </>
          ) : (
            <button class="btn btn-primary" disabled={!planned.length} onClick={start}>Commencer</button>
          )}
          {shown.length > 0 && <span class="small muted">≈ {sessionTotalMinutes(shown)} min</span>}
        </div>
      </section>

      <section class="home-stats">
        <div class="card home-stat"><strong>{doneCount} / {allLessons.length}</strong><span class="muted small">leçons faites</span></div>
        <div class="card home-stat"><strong>{totalDue()}</strong><span class="muted small">cartes à réviser</span></div>
        <div class="card home-stat"><strong>{weekMinutes}</strong><span class="muted small">min cette semaine</span></div>
      </section>

      <section class="card">
        <h2>La carte de l'aventure</h2>
        <p class="muted small">Chaque point est une leçon. Plein : fait. Contour : à portée de main. Grisé : plus loin sur la route.</p>
        <AdventureMap xp={state.xp} completed={state.completed} ranks={RANKS} />
      </section>
    </div>
  );
}
