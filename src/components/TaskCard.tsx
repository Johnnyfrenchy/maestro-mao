// Carte de révision « à faire » : Jouer (validée au Launchkey) ou Entendre (validée à l'oreille).
// La note FSRS vient de ta réponse, pas d'une auto-évaluation.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Eye, Volume2 } from 'lucide-preact';
import type { Flashcard } from '../content/types';
import { useHeldNotes, useMidiEvents } from '../core/hooks';
import { samePitchClasses } from '../core/theory';
import { generateQuestion, makeRng } from '../core/ear';
import { Rating } from '../core/srs';
import { Markdown } from './Markdown';
import { PianoKeyboard } from './PianoKeyboard';
import { usePlayer } from './EarTrainer';

export type TaskGrade = typeof Rating.Again | typeof Rating.Hard | typeof Rating.Good | typeof Rating.Easy;

/** Note FSRS d'une carte Jouer : sans faute et vite = Facile, sans faute = Bien, avec erreurs = Difficile, réponse vue = À revoir. */
export function gradePlay(errors: number, seconds: number, revealed: boolean): TaskGrade {
  if (revealed) return Rating.Again;
  if (errors > 0) return Rating.Hard;
  return seconds <= 4 ? Rating.Easy : Rating.Good;
}

export function TaskCard({ card, onGraded }: { card: Flashcard; onGraded: (g: TaskGrade) => void }) {
  return card.task?.kind === 'hear' ? <HearCard card={card} onGraded={onGraded} /> : <PlayCard card={card} onGraded={onGraded} />;
}

function PlayCard({ card, onGraded }: { card: Flashcard; onGraded: (g: TaskGrade) => void }) {
  const task = card.task as Extract<NonNullable<Flashcard['task']>, { kind: 'play' }>;
  const held = useHeldNotes();
  const [start] = useState(() => Date.now());
  const [errors, setErrors] = useState(0);
  const [progress, setProgress] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [done, setDone] = useState<TaskGrade | null>(null);
  const ended = useRef(false);
  const finish = () => {
    if (ended.current) return;
    ended.current = true;
    const g = gradePlay(errors, (Date.now() - start) / 1000, revealed);
    setDone(g);
    setTimeout(() => onGraded(g), 900);
  };

  useEffect(() => {
    if (done !== null || task.mode !== 'together' || held.length < task.notes.length) return;
    const ok = task.anyOctave ? samePitchClasses(held, task.notes) : task.notes.every((n) => held.includes(n)) && held.length === task.notes.length;
    if (ok) finish();
    else if (held.length >= task.notes.length) setErrors((e) => e + 1);
  }, [held]);

  useMidiEvents((e) => {
    if (done !== null || e.type !== 'noteon') return;
    if (task.mode === 'together') {
      if (task.notes.length === 1) {
        if (task.anyOctave ? (e.note - task.notes[0]) % 12 === 0 : e.note === task.notes[0]) finish();
        else setErrors((n) => n + 1);
      }
      return;
    }
    const expected = task.notes[progress];
    if (task.anyOctave ? (e.note - expected) % 12 === 0 : e.note === expected) {
      const p = progress + 1;
      setProgress(p);
      if (p === task.notes.length) finish();
    } else setErrors((n) => n + 1);
  }, [progress, done, errors, revealed]);

  const lo = Math.min(48, ...task.notes) , hi = Math.max(72, ...task.notes);
  return (
    <div class="grid task-card">
      <span class="chip soft small" style={{ justifySelf: 'start' }}>À jouer</span>
      <div class="fc-task-q"><Markdown text={card.front} /></div>
      <PianoKeyboard low={lo} high={hi} targets={revealed ? task.notes : []} targetPcs={task.anyOctave} labels={revealed ? 'targets' : 'c'} flats={task.flats} />
      {task.mode === 'sequence' && <div class="progress sm"><div style={{ width: `${(progress / task.notes.length) * 100}%` }} /></div>}
      <div class="row">
        {done === null && !revealed && <button class="btn" onClick={() => setRevealed(true)}><Eye size={16} /> Je ne sais plus, montre-moi</button>}
        {revealed && done === null && <span class="muted small">Joue-la quand même pour finir : la carte reviendra bientôt.</span>}
        {done !== null && <span class={`feedback ${done === Rating.Again || done === Rating.Hard ? 'info' : 'ok'}`}>
          {done === Rating.Easy ? 'Du premier coup, et vite !' : done === Rating.Good ? 'Bien joué !' : done === Rating.Hard ? `Trouvé, avec ${errors} faux pas.` : 'On la revoit bientôt.'} ({card.back})
        </span>}
        {errors > 0 && done === null && <span class="muted small">{errors} faux pas</span>}
      </div>
    </div>
  );
}

function HearCard({ card, onGraded }: { card: Flashcard; onGraded: (g: TaskGrade) => void }) {
  const task = card.task as Extract<NonNullable<Flashcard['task']>, { kind: 'hear' }>;
  const q = useMemo(() => generateQuestion(task.ear, task.level, makeRng(Date.now()), card.id), [card.id]);
  const player = usePlayer();
  const [picked, setPicked] = useState<number | null>(null);
  useEffect(() => { void player.full(q); return () => player.stop(); }, [q]);
  const ended = useRef(false);
  const choose = (i: number) => {
    if (ended.current) return;
    ended.current = true;
    setPicked(i);
    setTimeout(() => onGraded(i === q.answerIndex ? Rating.Good : Rating.Again), 1800);
  };
  return (
    <div class="grid task-card">
      <span class="chip soft small" style={{ justifySelf: 'start' }}>À l'oreille</span>
      <div class="fc-task-q"><Markdown text={card.front} /></div>
      <div class="row"><button class="btn" onClick={() => player.full(q)}><Volume2 size={16} /> Réécouter</button></div>
      <div class="quiz-choices">
        {q.choices.map((c, i) => (
          <button key={i} class={`quiz-choice ${picked === null ? '' : i === q.answerIndex ? 'ok' : picked === i ? 'err' : ''}`} disabled={picked !== null} onClick={() => choose(i)}>
            <span class="quiz-letter">{String.fromCharCode(65 + i)}</span>{c}
          </button>
        ))}
      </div>
      {picked !== null && <div class={`feedback ${picked === q.answerIndex ? 'ok' : 'info'}`}>{picked === q.answerIndex ? 'Bien entendu !' : q.explain}</div>}
    </div>
  );
}
