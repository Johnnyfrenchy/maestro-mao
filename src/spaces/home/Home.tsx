import { useState } from 'preact/hooks';
import { ArrowLeft, AudioWaveform, BookCheck, Check, Clock, Flame, Gem, Layers, Play, Piano, RotateCcw, Sparkles, Timer } from 'lucide-preact';
import { Flashcards } from '../../components/Flashcards';
import { useAppState } from '../../core/hooks';
import { RANKS, goalsFor, isDone, nextRankOf, nextRankProgress, rankOf } from '../../core/progress';
import { buildSession, sessionTotalMinutes, streakWithJoker, type SessionItem } from '../../core/session';
import { totalDue } from '../../core/srs';
import { updateState } from '../../core/storage';
import { CHAPTERS, findLesson } from '../../content';
import { navigate } from '../../router';
import { AdventureMap } from './AdventureMap';
import { lessonPath, loadStored, saveStored, skipDone, takeReviewFlag, todayKey, type Stored } from '../../core/sessionFlow';
import './home.css';
import { localDayKey } from '../../core/dates';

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
  const [reviewing, setReviewing] = useState(() => takeReviewFlag());

  const minutes = state.settings.sessionMinutes;
  const rank = rankOf(state);
  const next = nextRankOf(state);
  const pct = nextRankProgress(state);
  const goals = next ? goalsFor(next.id, state) : [];
  const { days, jokerUsed } = streakWithJoker(state.practice);
  const planned = buildSession(minutes);
  const allLessons = CHAPTERS.flatMap((c) => c.lessons);
  const doneCount = allLessons.filter((l) => state.completed[l.id]).length;
  const weekMinutes = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - i);
    return state.practice[localDayKey(d)] ?? 0;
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
        <button class="btn" onClick={() => setReviewing(false)}><ArrowLeft size={16} /> Retour à l'accueil</button>
        <Flashcards cardIds={current.cardIds} allowNew={0} title="Révisions du jour" onDone={onReviewDone} />
      </div>
    );
  }

  const label = (it: SessionItem) => it.kind === 'review'
    ? `Révisions : ${it.cardIds.length} carte${it.cardIds.length > 1 ? 's' : ''}`
    : findLesson(it.lessonId)?.lesson.title ?? it.lessonId;
  const shown = activeStored ? activeStored.items : planned;
  /** Pourquoi cet élément maintenant (une phrase). */
  const why = (it: SessionItem, list: SessionItem[]): string => {
    if (it.kind === 'review') return 'Tes cartes arrivent à échéance : on consolide avant d’apprendre du neuf.';
    const found = findLesson(it.lessonId);
    const req = found?.lesson.requires?.map((r) => findLesson(r)?.lesson).filter(Boolean) ?? [];
    const justBefore = req.find((l) => list.some((x) => x.kind === 'lesson' && x.lessonId === l!.id));
    if (justBefore) return `Tu mets en pratique dans Live ce que tu viens de voir : « ${justBefore.title} ».`;
    if (req.length) return `Tu as vu « ${req[req.length - 1]!.title} » : on l’applique maintenant.`;
    return found?.lesson.summary ?? '';
  };

  const todayMin = state.practice[todayKey()] ?? 0;
  const goalPct = Math.min(1, todayMin / Math.max(1, minutes));
  const R = 62, CIRC = 2 * Math.PI * R;
  const goalDone = todayMin >= minutes;
  const heroBtn = activeStored ? (
    <button class="btn btn-white btn-lg" onClick={() => run(activeStored)}><Play size={20} fill="currentColor" /> Reprendre la séance</button>
  ) : (
    <button class="btn btn-white btn-lg" disabled={!planned.length} onClick={start}><Play size={20} fill="currentColor" /> Commencer la séance</button>
  );
  const spaceIcon = (it: SessionItem) => it.kind === 'review' ? <Layers size={20} /> : it.space === 'ableton' ? <AudioWaveform size={20} /> : it.space === 'clavier' ? <Piano size={20} /> : <Sparkles size={20} />;
  const spaceColor = (it: SessionItem) => it.kind === 'review' ? 'accent' : it.space === 'ableton' ? 'ableton' : it.space === 'clavier' ? 'keys' : 'atelier';

  return (
    <div class="home">
      <header class="home-hero">
        <svg class="home-hero-deco" viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <circle cx="90" cy="230" r="120" fill="#fff" fill-opacity=".07" />
          <circle cx="560" cy="30" r="110" fill="#fff" fill-opacity=".08" />
          <path d="M0 200 q 60 -50 120 0 t 120 0 t 120 0 t 120 0 t 120 0" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="8" stroke-linecap="round" />
        </svg>
        <div class="home-hero-main">
          <h1>{greeting()} Loïc !</h1>
          <span class="home-rank-badge"><Sparkles size={16} /> {rank.name}</span>
          <p class="home-motto">{rank.motto}</p>
          <div class="home-xpbar" role="progressbar" aria-label="Progression vers le rang suivant" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><div style={{ width: `${pct}%` }} /></div>
          <div class="home-xpline"><Gem size={15} fill="currentColor" /> {state.xp} XP{next ? ` · vers ${next.name} :` : ' · rang maximal, bravo Maestro'}</div>
          {next && (
            <ul class="home-goals">
              {goals.map((g) => <li key={g.label} class={g.done ? 'done' : ''}>{g.done ? <Check size={14} /> : <span class="goal-dot" />} {g.label}{g.detail && !g.done ? ` (${g.detail})` : ''}</li>)}
            </ul>
          )}
          <div class="home-hero-cta">
            {heroBtn}
            {shown.length > 0 && <span class="home-cta-hint"><Clock size={15} /> ≈ {sessionTotalMinutes(shown)} min</span>}
          </div>
        </div>
        <div class="home-hero-side">
          <div class="home-ring" role="img" aria-label={`Objectif du jour : ${todayMin} minutes sur ${minutes}`}>
            <svg viewBox="0 0 150 150" width="150" height="150">
              <circle cx="75" cy="75" r={R} fill="none" stroke="rgba(255,255,255,.25)" stroke-width="14" />
              <circle cx="75" cy="75" r={R} fill="none" stroke={goalDone ? '#7dffc4' : '#ffd36b'} stroke-width="14" stroke-linecap="round" stroke-dasharray={CIRC} stroke-dashoffset={CIRC * (1 - goalPct)} transform="rotate(-90 75 75)" style={{ transition: 'stroke-dashoffset .8s var(--ease)' }} />
            </svg>
            <div class="home-ring-label">
              {goalDone ? <Check size={30} strokeWidth={3.5} /> : <strong>{todayMin}</strong>}
              <span>{goalDone ? 'Objectif atteint' : `/ ${minutes} min`}</span>
            </div>
          </div>
          <div class="home-streak" title="Un jour manqué par semaine ne casse pas ta série (joker).">
            <Flame size={30} fill="#ffb020" color="#ff5a4e" />
            <div><strong>{days}</strong> jour{days > 1 ? 's' : ''}<small>{jokerUsed ? 'Joker utilisé' : 'Joker dispo'}</small></div>
          </div>
        </div>
      </header>

      <section class="card home-session">
        <div class="row home-session-head">
          <h2>Séance du jour</h2>
          <div class="row chips-keys" role="group" aria-label="Durée de la séance">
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
              const c = spaceColor(it);
              return (
                <li key={i} class={`${done ? 'done' : ''}`} style={{ '--c': `var(--${c})`, '--c-soft': `var(--${c}-soft)`, '--c-dark': `var(--${c}-dark)` } as never}>
                  <span class="home-item-ico">{done ? <Check size={20} strokeWidth={3.5} /> : spaceIcon(it)}</span>
                  <span class="home-item-title">{label(it)}<small class="home-item-why">{why(it, shown)}</small></span>
                  <span class="chip soft small">{it.minutes} min</span>
                </li>
              );
            })}
          </ol>
        )}
        {activeStored && (
          <div class="row">
            <button class="btn" onClick={() => { saveStored(null); setStored(null); }}><RotateCcw size={16} /> Recommencer à zéro</button>
          </div>
        )}
      </section>

      <section class="home-stats">
        <div class="home-stat" style={{ '--c': 'var(--keys)', '--c-soft': 'var(--keys-soft)', '--c-ink': 'var(--keys-ink)' } as never}><span class="home-stat-ico"><BookCheck size={24} /></span><div><strong>{doneCount} / {allLessons.length}</strong><span class="muted small">leçons faites</span></div></div>
        <div class="home-stat" style={{ '--c': 'var(--accent)', '--c-soft': 'var(--accent-soft)', '--c-ink': 'var(--accent-dark)' } as never}><span class="home-stat-ico"><Layers size={24} /></span><div><strong>{totalDue()}</strong><span class="muted small">cartes à réviser</span></div></div>
        <div class="home-stat" style={{ '--c': 'var(--gold)', '--c-soft': 'var(--gold-soft)', '--c-ink': '#a86900' } as never}><span class="home-stat-ico"><Timer size={24} /></span><div><strong>{weekMinutes}</strong><span class="muted small">min cette semaine</span></div></div>
      </section>

      <section class="card">
        <h2>La carte de l'aventure</h2>
        <p class="muted small">Chaque pastille est une leçon. Pleine : faite. Contour : à portée de main. Grisée : plus loin sur la route.</p>
        <AdventureMap completed={state.completed} ranks={RANKS} />
      </section>
    </div>
  );
}
