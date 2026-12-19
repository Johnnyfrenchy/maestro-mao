// Moteur de leçon : enchaîne les étapes, valide automatiquement celles qui se jouent au clavier,
// et donne l'XP à la fin. Une étape bloquante (quiz, jeu, action) doit être réussie pour avancer.
import { useEffect, useRef, useState } from 'preact/hooks';
import confetti from 'canvas-confetti';
import { ArrowRight, Check, CircleAlert, ExternalLink, Gem, Headphones, PartyPopper, Play, Star, Volume2, X } from 'lucide-preact';
import type { Lesson, Step } from '../content/types';
import { Markdown } from './Markdown';
import { PianoKeyboard } from './PianoKeyboard';
import { GrooveTrainer } from './GrooveTrainer';
import { useHeldNotes, useMidiEvents } from '../core/hooks';
import { playNotes, playSequence } from '../core/audio';
import { samePitchClasses, midiToName } from '../core/theory';
import { complete, isDone } from '../core/progress';
import { flushPractice, usePracticeTimer } from '../core/practiceTimer';
import { openExternal } from '../core/opener';
import { advanceAfter, sessionContext } from '../core/sessionFlow';
import { cardsUnlockedBy, syncUnlockedCards } from '../core/unlocks';
import { findLesson } from '../content';
import { navigate } from '../router';
import { review, Rating } from '../core/srs';
import { getState } from '../core/storage';
import './lesson.css';

function pianoRange(notes: number[]): [number, number] {
  if (!notes.length) return [48, 72];
  const lo = Math.min(...notes), hi = Math.max(...notes);
  const low = Math.min(48, lo - (lo % 12));
  const high = Math.max(low + 24, hi + (12 - (hi % 12)) % 12);
  return [low, high];
}

function PlayStep({ step, onSolved, onWrong }: { step: Extract<Step, { kind: 'play' }>; onSolved: () => void; onWrong: (m: string | null) => void }) {
  const held = useHeldNotes();
  const [progress, setProgress] = useState(0);
  const [solved, setSolved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lang = getState().settings.noteNames;
  const flats = step.flats ?? /♭|bémol/.test(step.instruction);
  const [used, setUsed] = useState<number[]>([]);

  // Mode accord : toutes les notes cibles enfoncées en même temps.
  useEffect(() => {
    if (solved || step.mode !== 'together' || held.length < step.notes.length) return;
    const ok = step.anyOctave ? samePitchClasses(held, step.notes) : held.length === step.notes.length && step.notes.every((n) => held.includes(n));
    if (ok) { setSolved(true); onSolved(); }
  }, [held]);

  // Mode suite : les notes une par une, dans l'ordre.
  useMidiEvents((e) => {
    if (solved || step.mode !== 'sequence' || e.type !== 'noteon') return;
    const expected = step.notes[progress];
    const match = step.anyOctave ? (e.note - expected) % 12 === 0 : e.note === expected;
    if (match && step.distinct && used.includes(e.note)) {
      const msg = `Ce ${midiToName(e.note, lang, flats).replace(/-?\d+$/, '')}-là, tu l'as déjà joué : cherches-en un autre, plus grave ou plus aigu.`;
      setError(msg);
      onWrong(msg);
      return;
    }
    if (match) {
      setUsed((u) => [...u, e.note]);
      setError(null);
      onWrong(null);
      const p = progress + 1;
      setProgress(p);
      if (p === step.notes.length) { setSolved(true); onSolved(); }
    } else {
      const msg = step.anyOctave
        ? `Tu as joué ${midiToName(e.note, lang, flats).replace(/-?\d+$/, '')}, on attendait un ${midiToName(expected, lang, flats).replace(/-?\d+$/, '')}.`
        : `Tu as joué ${midiToName(e.note, lang, flats)}, on attendait ${midiToName(expected, lang, flats)}. On reprend depuis cette note.`;
      setError(msg);
      onWrong(msg);
    }
  }, [progress, solved, used]);

  const [low, high] = pianoRange(step.notes);
  const targets = step.showTarget === false ? [] : step.mode === 'sequence' && !solved ? [step.notes[progress]] : step.notes;
  return (
    <div class="grid lesson-play">
      <Markdown text={step.instruction} />
      {step.mode === 'sequence' && (
        <div class="progress sm"><div style={{ width: `${(progress / step.notes.length) * 100}%` }} /></div>
      )}
      <PianoKeyboard low={low} high={high} targets={targets} targetPcs={step.anyOctave} labels="targets" flats={flats} />
      <div class="row">
        <button class="btn" onClick={() => (step.mode === 'together' ? playNotes(step.notes) : playNotes(step.notes, { spread: 0.45, duration: 0.6 }))}><Volume2 size={18} /> Écouter le modèle</button>
        {!solved && !error && <span class="muted small">Joue sur ton Launchkey, ou sur le clavier ci-dessous. Pour un accord sans Launchkey, appuie sur plusieurs touches du clavier d'ordinateur en même temps (Q S D F… pour les blanches, Z E T Y U… pour les noires).</span>}
      </div>
    </div>
  );
}

/** Étape « touche ton contrôleur » : écoute les potards (CC) et les pads, et valide dès que le geste est fait. */
function MidiStep({ step, onSolved }: { step: Extract<Step, { kind: 'midi' }>; onSolved: () => void }) {
  const [seen, setSeen] = useState<string[]>([]);
  const [travel, setTravel] = useState<Record<string, [number, number]>>({});
  const [hits, setHits] = useState(0);
  const [solved, setSolved] = useState(false);
  const ex = step.expect;
  const need = ex.count ?? 1;
  useMidiEvents((e) => {
    if (solved) return;
    if (ex.channel && e.channel !== ex.channel) return;
    if (e.type === 'cc') {
      setSeen((s) => [`Potard/bouton CC ${e.controller} → ${e.value} (canal ${e.channel})`, ...s].slice(0, 4));
      if (ex.type === 'pad' || (ex.controller !== undefined && e.controller !== ex.controller)) return;
      const key = `${e.channel}-${e.controller}`;
      const [lo, hi] = travel[key] ?? [e.value, e.value];
      const next: [number, number] = [Math.min(lo, e.value), Math.max(hi, e.value)];
      setTravel((t) => ({ ...t, [key]: next }));
      if (ex.type === 'any' || next[1] - next[0] >= (ex.minTravel ?? 40)) { setSolved(true); onSolved(); }
    } else if (e.type === 'noteon') {
      setSeen((s) => [`Note ${e.note} vélocité ${e.velocity} (canal ${e.channel})`, ...s].slice(0, 4));
      if (ex.type === 'cc') return;
      const h = hits + 1;
      setHits(h);
      if (h >= need) { setSolved(true); onSolved(); }
    }
  }, [solved, travel, hits]);
  return (
    <div class="grid">
      <div class="action-badge" style={{ background: 'var(--keys-soft, #e6f8f0)', color: 'var(--keys-dark, #18a06a)' }}>Sur ton Launchkey</div>
      <Markdown text={step.instruction} />
      {step.hint && <details><summary>Un indice ?</summary><Markdown text={step.hint} /></details>}
      <div class="card" style={{ background: 'var(--surface-2)', boxShadow: 'none' }}>
        <div class="small muted">Ce que Maestro reçoit :</div>
        {seen.length ? seen.map((l, i) => <div key={i} class="small" style={{ fontFamily: 'monospace', opacity: 1 - i * 0.2 }}>{l}</div>) : <div class="small muted">rien pour l'instant… vérifie que le Launchkey est branché.</div>}
      </div>
      {solved && <span class="feedback ok">Parfait, c'est capté !</span>}
    </div>
  );
}

/** Étape vérifiée dans Live : interroge Live toutes les 1,5 s via AbletonOSC ; sinon validation manuelle. */
function LiveCheckStep({ step, onSolved }: { step: Extract<Step, { kind: 'liveCheck' }>; onSolved: () => void }) {
  const [status, setStatus] = useState<string>('Je regarde ce qui se passe dans Live…');
  const [connected, setConnected] = useState<boolean | null>(null);
  const [solved, setSolved] = useState(false);
  useEffect(() => {
    if (solved) return;
    let alive = true;
    let busy = false;
    const tick = async () => {
      if (busy || !alive) return;
      busy = true;
      try {
        const { evaluate } = await import('../core/liveApi');
        const [ok, msg] = await evaluate(step.check);
        if (!alive) return;
        setConnected(true);
        setStatus(msg);
        if (ok) { setSolved(true); onSolved(); }
      } catch {
        if (alive) setConnected(false);
      } finally { busy = false; }
    };
    tick();
    const id = setInterval(tick, 1500);
    return () => { alive = false; clearInterval(id); };
  }, [solved]);
  return (
    <div class="grid">
      <div class="action-badge">À faire dans Ableton Live</div>
      <Markdown text={step.instruction} />
      {step.shortcut && <p>Raccourci : <kbd>{step.shortcut}</kbd></p>}
      {step.hint && <details><summary>Un indice ?</summary><Markdown text={step.hint} /></details>}
      {connected === true && !solved && <div class="feedback info">👀 Maestro regarde Live : {status}</div>}
      {solved && <div class="feedback ok">Vu dans Live : c'est fait ! ({status})</div>}
      {connected === false && !solved && (
        <>
          <div class="small muted">Maestro ne voit pas Live pour l'instant (Réglages › Connexion à Live › niveau 2). Valide toi-même :</div>
          <label class="row"><input type="checkbox" onChange={(e) => { if ((e.currentTarget as HTMLInputElement).checked) { setSolved(true); onSolved(); } }} /> C'est fait</label>
        </>
      )}
    </div>
  );
}

function QuizStep({ step, onSolved, onWrong }: { step: Extract<Step, { kind: 'quiz' }>; onSolved: () => void; onWrong: (m: string | null) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const right = picked === step.answer;
  return (
    <div class="grid">
      <div class="quiz-question"><Markdown text={step.question} /></div>
      <div class="quiz-choices">
        {step.choices.map((c, i) => (
          <button
            key={i}
            class={`quiz-choice ${picked === i ? (right ? 'ok pop' : 'err shake') : ''}`}
            disabled={right}
            onClick={() => { setPicked(i); if (i === step.answer) { onWrong(null); onSolved(); } else onWrong('Pas tout à fait, réessaie !'); }}
          >
            <span class="quiz-letter">{picked === i ? (right ? <Check size={18} strokeWidth={3.5} /> : <X size={18} strokeWidth={3.5} />) : String.fromCharCode(65 + i)}</span>
            <span>{c}</span>
          </button>
        ))}
      </div>
      {right && <div class="feedback ok rise"><Markdown text={step.explain} /></div>}
    </div>
  );
}

function StepView({ step, onSolved, onWrong }: { step: Step; onSolved: () => void; onWrong: (m: string | null) => void }) {
  switch (step.kind) {
    case 'text':
      return <div>{step.title && <h3>{step.title}</h3>}<Markdown text={step.body} /></div>;
    case 'action':
      return (
        <div class="grid">
          <div class="action-badge"><Play size={14} fill="currentColor" /> À faire dans Ableton Live</div>
          <Markdown text={step.instruction} />
          {step.shortcut && <p>Raccourci : <kbd>{step.shortcut}</kbd></p>}
          {step.hint && <details><summary>Un indice ?</summary><Markdown text={step.hint} /></details>}
          <label class="action-check"><input type="checkbox" onChange={(e) => (e.currentTarget as HTMLInputElement).checked && onSolved()} /> <span>C'est fait</span></label>
        </div>
      );
    case 'quiz':
      return <QuizStep step={step} onSolved={onSolved} onWrong={onWrong} />;
    case 'play':
      return <PlayStep step={step} onSolved={onSolved} onWrong={onWrong} />;
    case 'listen':
      return (
        <div class="grid">
          <Markdown text={step.instruction} />
          <div><button class="btn btn-keys btn-lg" onClick={() => (step.arpeggio ? playNotes(step.chords.flat(), { spread: 0.3, duration: 0.5 }) : playSequence(step.chords, step.beat ?? 1))}><Headphones size={20} /> Écouter</button></div>
        </div>
      );
    case 'groove':
      return <div class="grid"><Markdown text={step.instruction} /><GrooveTrainer groove={step.groove} onPass={onSolved} /></div>;
    case 'liveCheck':
      return <LiveCheckStep step={step} onSolved={onSolved} />;
    case 'midi':
      return <MidiStep step={step} onSolved={onSolved} />;
    case 'link':
      return (
        <div class="grid">
          <h3>{step.title}</h3>
          <Markdown text={step.note} />
          <div><a class="btn" href={step.url} rel="noreferrer" onClick={(e) => { e.preventDefault(); void openExternal(step.url); }}>Ouvrir <ExternalLink size={16} /></a></div>
        </div>
      );
  }
}

const BLOCKING: Step['kind'][] = ['action', 'quiz', 'play', 'groove', 'midi', 'liveCheck'];

function CountUp({ to }: { to: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || to <= 0) { setN(to); return; }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 1100);
      setN(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{n}</>;
}

/** Étoiles de fin de leçon d'après le nombre d'erreurs (notes ou réponses fausses). */
export function starsForErrors(n: number): 1 | 2 | 3 {
  return n <= 1 ? 3 : n <= 5 ? 2 : 1;
}

export function LessonPlayer({ lesson, onExit }: { lesson: Lesson; onExit: () => void }) {
  const [i, setI] = useState(0);
  const [solved, setSolved] = useState<Record<number, boolean>>({});
  const [wrong, setWrong] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  usePracticeTimer();
  const errors = useRef(0);
  const onWrong = (m: string | null) => { if (m) errors.current++; setWrong(m); };
  const step = lesson.steps[i];
  const blocking = BLOCKING.includes(step.kind);
  const canNext = !blocking || solved[i];
  // Figé au montage : après finish() la leçon est déjà « faite », ce qui afficherait à tort « Révision faite ».
  const already = useRef(isDone(lesson.id)).current;
  const last = i === lesson.steps.length - 1;

  const go = (n: number) => { setWrong(null); setI(n); };

  const placed = useRef(false);
  const finish = () => {
    if (lesson.placement) {
      // Test de niveau : on valide les leçons du chapitre seulement si le test est réussi.
      placed.current = errors.current <= lesson.placement.maxErrors;
      if (placed.current) {
        for (const id of lesson.placement.lessonIds) {
          const l = findLesson(id)?.lesson;
          complete(id, l?.xp ?? 0);
        }
        syncUnlockedCards(lesson.placement.lessonIds);
      }
      flushPractice(true);
      setFinished(true);
      return;
    }
    complete(lesson.id, lesson.xp);
    // Les cartes débloquées entrent dans les révisions (première vue = « Bien »).
    syncUnlockedCards([lesson.id]);
    flushPractice(true);
    setFinished(true);
  };

  useEffect(() => {
    if (!finished || (lesson.placement && !placed.current) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#5b5bf0', '#ff7a2f', '#22c483', '#9b5cff', '#ffb020', '#ff5a4e'];
    confetti({ particleCount: 110, spread: 80, origin: { y: 0.55 }, colors });
    const t = setTimeout(() => {
      confetti({ particleCount: 60, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors });
      confetti({ particleCount: 60, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors });
    }, 350);
    return () => { clearTimeout(t); confetti.reset(); };
  }, [finished]);

  if (finished && lesson.placement) {
    const p = lesson.placement;
    const ok = placed.current;
    const cards = p.lessonIds.reduce((a, id) => a + cardsUnlockedBy(id).length, 0);
    return (
      <div class="lesson-finish">
        <div class="finish-medal pop">{ok ? <PartyPopper size={54} strokeWidth={2.2} /> : <Star size={54} strokeWidth={2.2} />}</div>
        <h1>{ok ? 'Chapitre validé !' : 'Pas encore tout à fait'}</h1>
        <p class="finish-title">{lesson.title}</p>
        <p class="muted">
          {errors.current === 0 ? 'Sans faute.' : `${errors.current} erreur${errors.current > 1 ? 's' : ''} (jusqu'à ${p.maxErrors} autorisée${p.maxErrors > 1 ? 's' : ''}).`}{' '}
          {ok ? `Les ${p.lessonIds.length} leçons du chapitre sont marquées comme faites.` : 'Reprends les leçons du chapitre : tu iras vite sur ce que tu connais déjà.'}
        </p>
        {ok && cards ? <p class="muted">{cards} carte(s) ajoutée(s) à tes révisions, pour garder tout ça au chaud.</p> : null}
        {ok && <div class="finish-xp"><Gem size={28} fill="currentColor" /><span>+<CountUp to={lesson.xp} /> XP</span></div>}
        <button class="btn btn-ok btn-lg" onClick={onExit} autofocus>Continuer <ArrowRight size={20} /></button>
      </div>
    );
  }

  if (finished) {
    const flow = sessionContext(lesson.id);
    const stars = starsForErrors(errors.current);
    return (
      <div class="lesson-finish">
        <div class="finish-medal pop"><PartyPopper size={54} strokeWidth={2.2} /></div>
        <h1>Leçon terminée !</h1>
        <p class="finish-title">{lesson.title}</p>
        <div class="finish-stars" aria-label={`${stars} étoile${stars > 1 ? 's' : ''} sur 3`}>
          {[0, 1, 2].map((k) => <Star key={k} size={46} fill={k < stars ? '#ffb020' : 'none'} color={k < stars ? '#d98c00' : '#c9cbd6'} class="finish-star" style={{ animationDelay: `${0.25 + k * 0.18}s` }} />)}
        </div>
        <p class="muted small" style={{ margin: 0 }}>
          {errors.current === 0 ? 'Sans faute, bravo !' : `${errors.current} erreur${errors.current > 1 ? 's' : ''} en route.`}
          {stars < 3 && ' Refais la leçon quand tu veux pour décrocher les 3 étoiles.'}
        </p>
        <div class="finish-xp">
          <Gem size={28} fill="currentColor" />
          <span>{already ? 'Révision faite' : <>+<CountUp to={lesson.xp} /> XP</>}</span>
        </div>
        {cardsUnlockedBy(lesson.id).length ? <p class="muted">{cardsUnlockedBy(lesson.id).length} carte(s) ajoutée(s) à tes révisions.</p> : null}
        {flow ? (
          <div class="grid" style={{ justifyItems: 'center', gap: 10 }}>
            <div class="small muted">Séance du jour : étape {flow.step} sur {flow.total}</div>
            <div class="session-dots" style={{ display: 'flex', gap: 6 }}>
              {Array.from({ length: flow.total }, (_, k) => (
                <span key={k} style={{ width: 28, height: 8, borderRadius: 4, background: k < flow.step ? 'var(--ok)' : 'var(--border)' }} />
              ))}
            </div>
            <button class="btn btn-ok btn-lg" autofocus onClick={() => navigate(advanceAfter(lesson.id))}>
              {flow.next
                ? <>Suivant : {flow.next.kind === 'review' ? 'tes révisions' : findLesson(flow.next.lessonId)?.lesson.title ?? 'leçon suivante'} <ArrowRight size={20} /></>
                : <>Séance terminée, retour à l'accueil <ArrowRight size={20} /></>}
            </button>
            <button class="btn btn-ghost" onClick={onExit}>Rester dans cet espace</button>
          </div>
        ) : (
          <button class="btn btn-ok btn-lg" onClick={onExit} autofocus>Continuer <ArrowRight size={20} /></button>
        )}
      </div>
    );
  }

  const state = wrong ? 'wrong' : blocking && solved[i] ? 'right' : 'idle';
  const nextLabel = last ? 'Terminer la leçon' : 'Suivant';
  const onNext = () => (last ? finish() : go(i + 1));

  const inSession = sessionContext(lesson.id);
  return (
    <div class="lesson">
      <div class="lesson-head">
        <button class="lesson-close" onClick={onExit} aria-label="Quitter la leçon" title="Quitter la leçon"><X size={26} strokeWidth={3} /></button>
        <div class="lesson-bar">
          <div class="progress" role="progressbar" aria-valuemin={0} aria-valuemax={lesson.steps.length} aria-valuenow={i + (canNext ? 1 : 0)} aria-label="Progression de la leçon"><div style={{ width: `${((i + (canNext ? 1 : 0)) / lesson.steps.length) * 100}%` }} /></div>
          <div class="small muted lesson-sub">{lesson.title} · étape {i + 1}/{lesson.steps.length}{inSession && <> · <strong>séance du jour {inSession.step}/{inSession.total}</strong></>}</div>
        </div>
      </div>
      <div class="lesson-step" key={i}>
        <StepView step={step} onSolved={() => { setWrong(null); setSolved((s) => ({ ...s, [i]: true })); }} onWrong={onWrong} />
      </div>
      <div class={`lesson-footer ${state}`} role="status" aria-live="polite">
        <div class="lesson-footer-in">
          {state !== 'right' && (
            <button class="btn btn-ghost" disabled={i === 0} onClick={() => go(i - 1)}>Précédent</button>
          )}
          {state === 'right' && (
            <div class="lf-msg pop"><span class="lf-ico"><Check size={30} strokeWidth={4} /></span><strong>Bravo !</strong></div>
          )}
          {state === 'wrong' && (
            <div class="lf-msg shake"><span class="lf-ico"><CircleAlert size={30} strokeWidth={3} /></span><span class="lf-text">{wrong}</span></div>
          )}
          <div style={{ flex: 1 }} />
          {state !== 'wrong' && (
            <button class={`btn btn-lg ${state === 'right' ? 'btn-white' : 'btn-primary'}`} disabled={!canNext} onClick={onNext}>
              {nextLabel} <ArrowRight size={20} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
