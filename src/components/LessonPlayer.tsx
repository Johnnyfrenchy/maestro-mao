// Moteur de leçon : enchaîne les étapes, valide automatiquement celles qui se jouent au clavier,
// et donne l'XP à la fin. Une étape bloquante (quiz, jeu, action) doit être réussie pour avancer.
import { useEffect, useRef, useState } from 'preact/hooks';
import type { Lesson, Step } from '../content/types';
import { Markdown } from './Markdown';
import { PianoKeyboard } from './PianoKeyboard';
import { GrooveTrainer } from './GrooveTrainer';
import { useHeldNotes, useMidiEvents } from '../core/hooks';
import { playNotes, playSequence } from '../core/audio';
import { samePitchClasses, midiToName } from '../core/theory';
import { complete, isDone, logPractice } from '../core/progress';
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

function PlayStep({ step, onSolved }: { step: Extract<Step, { kind: 'play' }>; onSolved: () => void }) {
  const held = useHeldNotes();
  const [progress, setProgress] = useState(0);
  const [solved, setSolved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lang = getState().settings.noteNames;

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
    if (match) {
      setError(null);
      const p = progress + 1;
      setProgress(p);
      if (p === step.notes.length) { setSolved(true); onSolved(); }
    } else {
      setError(`Tu as joué ${midiToName(e.note, lang)}, on attendait ${midiToName(expected, lang)}. On reprend depuis cette note.`);
    }
  }, [progress, solved]);

  const [low, high] = pianoRange(step.notes);
  const targets = step.showTarget === false ? [] : step.mode === 'sequence' && !solved ? [step.notes[progress]] : step.notes;
  return (
    <div class="grid">
      <Markdown text={step.instruction} />
      {step.mode === 'sequence' && (
        <div class="progress"><div style={{ width: `${(progress / step.notes.length) * 100}%` }} /></div>
      )}
      <PianoKeyboard low={low} high={high} targets={targets} targetPcs={step.anyOctave} labels="targets" />
      <div class="row">
        <button class="btn" onClick={() => (step.mode === 'together' ? playNotes(step.notes) : playNotes(step.notes, { spread: 0.45, duration: 0.6 }))}>Écouter le modèle</button>
        {solved && <span class="feedback ok">Bravo, c'est ça !</span>}
        {!solved && error && <span class="feedback err">{error}</span>}
      </div>
    </div>
  );
}

function QuizStep({ step, onSolved }: { step: Extract<Step, { kind: 'quiz' }>; onSolved: () => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const right = picked === step.answer;
  return (
    <div class="grid">
      <Markdown text={step.question} />
      <div class="quiz-choices">
        {step.choices.map((c, i) => (
          <button
            key={i}
            class={`btn quiz-choice ${picked === i ? (right ? 'ok' : 'err') : ''}`}
            disabled={right}
            onClick={() => { setPicked(i); if (i === step.answer) onSolved(); }}
          >{c}</button>
        ))}
      </div>
      {picked !== null && (
        <div class={`feedback ${right ? 'ok' : 'err'}`}>
          {right ? <Markdown text={step.explain} /> : 'Pas tout à fait, réessaie !'}
        </div>
      )}
    </div>
  );
}

function StepView({ step, onSolved }: { step: Step; onSolved: () => void }) {
  switch (step.kind) {
    case 'text':
      return <div>{step.title && <h3>{step.title}</h3>}<Markdown text={step.body} /></div>;
    case 'action':
      return (
        <div class="grid">
          <div class="action-badge">À faire dans Ableton Live</div>
          <Markdown text={step.instruction} />
          {step.shortcut && <p>Raccourci : <kbd>{step.shortcut}</kbd></p>}
          {step.hint && <details><summary>Un indice ?</summary><Markdown text={step.hint} /></details>}
          <label class="row"><input type="checkbox" onChange={(e) => (e.currentTarget as HTMLInputElement).checked && onSolved()} /> C'est fait</label>
        </div>
      );
    case 'quiz':
      return <QuizStep step={step} onSolved={onSolved} />;
    case 'play':
      return <PlayStep step={step} onSolved={onSolved} />;
    case 'listen':
      return (
        <div class="grid">
          <Markdown text={step.instruction} />
          <div><button class="btn btn-primary" onClick={() => (step.arpeggio ? playNotes(step.chords.flat(), { spread: 0.3, duration: 0.5 }) : playSequence(step.chords, step.beat ?? 1))}>▶ Écouter</button></div>
        </div>
      );
    case 'groove':
      return <div class="grid"><Markdown text={step.instruction} /><GrooveTrainer groove={step.groove} onPass={onSolved} /></div>;
    case 'link':
      return (
        <div class="grid">
          <h3>{step.title}</h3>
          <Markdown text={step.note} />
          <div><a class="btn" href={step.url} target="_blank" rel="noreferrer">Ouvrir ↗</a></div>
        </div>
      );
  }
}

const BLOCKING: Step['kind'][] = ['action', 'quiz', 'play', 'groove'];

export function LessonPlayer({ lesson, onExit }: { lesson: Lesson; onExit: () => void }) {
  const [i, setI] = useState(0);
  const [solved, setSolved] = useState<Record<number, boolean>>({});
  const [finished, setFinished] = useState(false);
  const started = useRef(Date.now());
  const step = lesson.steps[i];
  const canNext = !BLOCKING.includes(step.kind) || solved[i];
  const already = isDone(lesson.id);

  const finish = () => {
    complete(lesson.id, lesson.xp);
    // Les cartes débloquées entrent dans les révisions (première vue = « Bien »).
    lesson.unlocksCards?.forEach((id) => { if (!getState().srs[id]) review(id, Rating.Good); });
    logPractice(Math.max(1, Math.round((Date.now() - started.current) / 60000)));
    setFinished(true);
  };

  if (finished) {
    return (
      <div class="card lesson-done">
        <div class="done-emoji">🎉</div>
        <h2>Leçon terminée : {lesson.title}</h2>
        <p class="muted">{already ? 'Révision faite, bien joué !' : `+${lesson.xp} XP pour ton aventure.`}</p>
        {lesson.unlocksCards?.length ? <p>{lesson.unlocksCards.length} carte(s) ajoutée(s) à tes révisions.</p> : null}
        <button class="btn btn-primary" onClick={onExit}>Continuer</button>
      </div>
    );
  }

  return (
    <div class="lesson">
      <div class="row lesson-head">
        <button class="btn" onClick={onExit}>← Retour</button>
        <div style={{ flex: 1 }}>
          <div class="small muted">{lesson.title} · étape {i + 1}/{lesson.steps.length}</div>
          <div class="progress"><div style={{ width: `${((i + (canNext ? 1 : 0)) / lesson.steps.length) * 100}%` }} /></div>
        </div>
      </div>
      <div class="card lesson-step" key={i}>
        <StepView step={step} onSolved={() => setSolved((s) => ({ ...s, [i]: true }))} />
      </div>
      <div class="row lesson-nav">
        <button class="btn" disabled={i === 0} onClick={() => setI(i - 1)}>Précédent</button>
        <div style={{ flex: 1 }} />
        {i < lesson.steps.length - 1 ? (
          <button class="btn btn-primary" disabled={!canNext} onClick={() => setI(i + 1)}>Suivant</button>
        ) : (
          <button class="btn btn-primary" disabled={!canNext} onClick={finish}>Terminer la leçon</button>
        )}
      </div>
    </div>
  );
}
