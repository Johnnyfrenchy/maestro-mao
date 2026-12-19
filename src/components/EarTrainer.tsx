// Entraînement de l'oreille : cadence pour installer la tonalité, puis une question à reconnaître.
import { useEffect, useRef, useState } from 'preact/hooks';
import { ArrowRight, ArrowUpDown, Check, Hash, Layers, Lock, Music, RotateCcw, Star, Volume2, Waypoints, X } from 'lucide-preact';
import { useAppState, useMidiEvents } from '../core/hooks';
import { ensureAudio, playNotes, playSequence } from '../core/audio';
import { addXp, isDone } from '../core/progress';
import { usePracticeTimer } from '../core/practiceTimer';
import { scaleById } from '../core/theory';
import {
  EAR_KINDS, INTERVAL_NAMES, PASS_SCORE, SERIES_LENGTH, bestScore, generateSeries, intervalChoices, isLevelUnlocked, kindMeta, recordSeries, starsFor,
  type EarKind, type EarQuestion,
} from '../core/ear';
import { PianoKeyboard } from './PianoKeyboard';
import './ear.css';

const ICONS: Record<EarKind, preact.JSX.Element> = {
  degree: <Hash size={26} />,
  interval: <ArrowUpDown size={26} />,
  chord: <Layers size={26} />,
  progression: <Waypoints size={26} />,
};

const CADENCE_BEAT = 0.7;

function Stars({ n, size = 16 }: { n: number; size?: number }) {
  return (
    <span class="ear-stars" aria-label={`${n} étoile${n > 1 ? 's' : ''} sur 3`}>
      {[1, 2, 3].map((i) => <Star key={i} size={size} class={i <= n ? 'on' : 'off'} fill={i <= n ? 'currentColor' : 'none'} />)}
    </span>
  );
}

// ---- Lecture sonore ----

interface Player { stop: () => void; full: (q: EarQuestion) => void; target: (q: EarQuestion) => void }

export function usePlayer(): Player {
  const timer = useRef<number | undefined>(undefined);
  const stop = () => window.clearTimeout(timer.current);
  useEffect(() => stop, []);

  const target = async (q: EarQuestion) => {
    const { notes, chords, harmonic } = q.playback;
    if (q.kind === 'progression') await playSequence(chords!, 1.0);
    else if (q.kind === 'chord') await playNotes(chords![0], { duration: 2 });
    else if (q.kind === 'interval' && !harmonic) await playNotes(notes!, { spread: 0.8, duration: 1.2 });
    else await playNotes(notes!, { duration: 1.8 });
  };
  const full = async (q: EarQuestion) => {
    stop();
    await ensureAudio();
    const cad = q.playback.cadence;
    if (cad) {
      await playSequence(cad, CADENCE_BEAT);
      timer.current = window.setTimeout(() => target(q), (cad.length * CADENCE_BEAT + 0.35) * 1000);
    } else await target(q);
  };
  return { stop, full, target: (q) => { stop(); void target(q); } };
}

// ---- Réponse jouée au clavier ----

/** Traduit une note jouée en index de choix (ou null si elle ne correspond à aucun choix). */
function choiceForNote(q: EarQuestion, note: number): number | null {
  if (!q.answerNotes) return null;
  if (q.kind === 'degree') {
    const tonic = q.playback.cadence![0][0];
    const scale = scaleById(q.level >= 4 ? 'minor' : 'major').intervals;
    const pc = (((note - tonic) % 12) + 12) % 12;
    const degree = scale.indexOf(pc) + 1;
    if (degree === 0) return null;
    const i = q.choices.findIndex((c) => c.startsWith(`${degree} `));
    return i >= 0 ? i : null;
  }
  if (q.kind === 'interval') {
    const root = q.playback.notes![0];
    let d = note - root;
    if (d <= 0) return null;
    if (d > 12) d = ((d - 1) % 12) + 1;
    const i = intervalChoices(q.level).indexOf(INTERVAL_NAMES[d]);
    return i >= 0 ? i : null;
  }
  return null;
}

// ---- Écrans ----

function Menu({ onStart }: { onStart: (kind: EarKind, level: number) => void }) {
  useAppState();
  return (
    <div class="grid">
      <p class="muted ear-intro">
        On commence toujours par une petite cadence qui installe la tonalité : ton oreille se repère par rapport à la tonique, comme les musiciens pros.
        Réussis 8 questions sur 10 pour débloquer le niveau suivant.
      </p>
      <div class="ear-kinds">
        {EAR_KINDS.map((k) => (
          <section key={k.kind} class="card ear-kind">
            <div class="ear-kind-head">
              <span class="ear-kind-icon">{ICONS[k.kind]}</span>
              <div>
                <h3>{k.title}</h3>
                <p class="muted small">{k.blurb}</p>
              </div>
            </div>
            <div class="ear-levels">
              {Array.from({ length: k.levels }, (_, i) => {
                const level = i + 1;
                const unlocked = isLevelUnlocked(k.kind, level);
                const best = bestScore(k.kind, level);
                return (
                  <button key={level} class={`ear-level ${best !== null && best >= PASS_SCORE ? 'passed' : ''}`} disabled={!unlocked} onClick={() => onStart(k.kind, level)}>
                    <span class="ear-level-n">{unlocked ? level : <Lock size={14} />}</span>
                    <span class="ear-level-label">{k.levelLabels[i]}</span>
                    <span class="ear-level-best">
                      {best !== null ? <><Stars n={starsFor(best)} size={14} /> <b>{best}/{SERIES_LENGTH}</b></> : unlocked ? <span class="muted small">à tenter</span> : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

interface Summary { score: number; passed: boolean; record: boolean; stars: number; xp: number; firstPass: boolean }

function Series({ kind, level, onExit, onNext, onReplay }: {
  kind: EarKind; level: number; onExit: () => void; onNext: (level: number) => void; onReplay: () => void;
}) {
  const meta = kindMeta(kind);
  const [questions] = useState(() => generateSeries(kind, level));
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const player = usePlayer();
  const q = questions[idx];
  const answered = picked !== null;
  const correct = answered && picked === q.answerIndex;

  // Lance la question à l'arrivée (nécessite un geste préalable : le clic sur le niveau).
  useEffect(() => {
    if (!summary) void player.full(q);
    return player.stop;
  }, [idx, !!summary]);

  const choose = (i: number) => {
    if (answered) return;
    setPicked(i);
    if (i === q.answerIndex) setScore((s) => s + 1);
    player.stop();
    window.setTimeout(() => player.target(q), 450);
  };

  useMidiEvents((e) => {
    if (e.type !== 'noteon' || answered || summary) return;
    const i = choiceForNote(q, e.note);
    if (i !== null) choose(i);
  }, [idx, picked, summary]);

  const next = () => {
    if (idx + 1 < questions.length) { setIdx(idx + 1); setPicked(null); return; }
    const firstPass = !isDone(`ear-${kind}-${level}`);
    const res = recordSeries(kind, level, score);
    let xp = 0;
    if (res.passed && firstPass) xp = 30;
    else if (score > 0) { xp = Math.max(1, Math.round(score / 2)); addXp(xp); }
    setSummary({ score, passed: res.passed, record: res.record, stars: res.stars, xp, firstPass });
  };

  if (summary) {
    const hasNext = level < meta.levels;
    return (
      <section class="card ear-end">
        <div class="ear-end-score">{summary.score}<span>/{SERIES_LENGTH}</span></div>
        <Stars n={summary.stars} size={38} />
        <h2>{summary.passed ? (summary.score === SERIES_LENGTH ? 'Oreille de lynx !' : 'Niveau validé !') : 'Presque !'}</h2>
        <p class="muted">
          {summary.passed
            ? summary.firstPass ? 'Premier passage validé : le niveau suivant est débloqué.' : 'Niveau déjà validé, bien joué de le retravailler.'
            : `Il faut ${PASS_SCORE}/${SERIES_LENGTH} pour valider. Réécoute bien la cadence, elle est ton point de repère.`}
        </p>
        <div class="row" style={{ justifyContent: 'center' }}>
          {summary.xp > 0 && <span class="chip gold">+{summary.xp} XP</span>}
          {summary.record && <span class="chip badge-ok">Nouveau record</span>}
        </div>
        <div class="row" style={{ justifyContent: 'center' }}>
          <button class="btn" onClick={onExit}>Retour</button>
          <button class="btn" onClick={onReplay}><RotateCcw size={16} /> Rejouer</button>
          {summary.passed && hasNext && <button class="btn btn-keys" onClick={() => onNext(level + 1)}>Niveau {level + 1} <ArrowRight size={16} /></button>}
        </div>
      </section>
    );
  }

  const chordNotes = q.playback.chords?.[0];
  const targets = answered ? (q.answerNotes ?? (q.kind === 'chord' ? chordNotes : undefined)) : undefined;
  const canPlay = !!q.answerNotes;
  const pct = ((idx + (answered ? 1 : 0)) / questions.length) * 100;

  return (
    <div class="grid ear-series">
      <div class="ear-top">
        <button class="btn btn-ghost" onClick={onExit}><X size={16} /> Quitter</button>
        <div class="ear-top-mid">
          <div class="small muted"><strong>{meta.title}</strong> · niveau {level} · question {idx + 1}/{questions.length}</div>
          <div class="progress sm"><div style={{ width: `${pct}%` }} /></div>
        </div>
        <span class="chip soft"><Check size={14} strokeWidth={3} /> {score}</span>
      </div>

      <section class="card ear-q">
        <h2>{q.kind === 'degree' ? 'Quel degré entends-tu ?' : q.kind === 'interval' ? 'Quel intervalle entends-tu ?' : q.kind === 'chord' ? 'Quel accord entends-tu ?' : 'Quelle progression entends-tu ?'}</h2>
        <p class="muted small">
          {q.kind === 'degree' && 'Écoute la cadence : elle te donne la tonalité. Puis une note arrive : quelle place occupe-t-elle dans la gamme ?'}
          {q.kind === 'interval' && (q.playback.harmonic ? 'Les deux notes sonnent ensemble.' : 'Deux notes jouées l’une après l’autre, en montant.')}
          {q.kind === 'chord' && 'Écoute la couleur : lumineuse, sombre, tendue, flottante ?'}
          {q.kind === 'progression' && 'Une cadence pour la tonalité, puis quatre accords.'}
        </p>
        <div class="row" style={{ justifyContent: 'center' }}>
          <button class="btn btn-keys btn-lg" onClick={() => void player.full(q)}><Volume2 size={18} /> Réécouter</button>
          <button class="btn" onClick={() => { void ensureAudio(); player.target(q); }}>
            <Music size={16} /> {q.kind === 'chord' ? 'Juste l’accord' : q.kind === 'progression' ? 'Juste les accords' : q.kind === 'interval' ? 'Juste les notes' : 'Juste la note'}
          </button>
        </div>
      </section>

      <div class={`ear-choices n${q.choices.length}`} role="group" aria-label="Réponses">
        {q.choices.map((c, i) => {
          const state = !answered ? '' : i === q.answerIndex ? 'right' : i === picked ? 'wrong' : 'dim';
          return (
            <button key={i} class={`ear-choice ${state} ${q.kind}`} disabled={answered && state === 'dim'} onClick={() => choose(i)}>
              {c}
              {state === 'right' && <Check size={18} strokeWidth={3} />}
              {state === 'wrong' && <X size={18} strokeWidth={3} />}
            </button>
          );
        })}
      </div>

      {answered && (
        <div class={`feedback ${correct ? 'ok' : 'err'} ear-fb`}>
          <div>
            <strong>{correct ? 'Bravo !' : 'Pas tout à fait.'}</strong> {q.explain}
          </div>
          <button class="btn btn-keys" onClick={next} autofocus>{idx + 1 < questions.length ? 'Suivant' : 'Voir mon score'} <ArrowRight size={16} /></button>
        </div>
      )}

      {kind !== 'progression' && (
        <div class="ear-piano">
          {canPlay && !answered && <p class="muted small ear-piano-hint">Tu peux aussi répondre en jouant la note sur ton Launchkey ou sur ce clavier (n’importe quelle octave).</p>}
          <PianoKeyboard low={48} high={84} targets={targets} targetPcs={q.kind === 'degree'} labels="c" />
        </div>
      )}
    </div>
  );
}

export function EarTrainer() {
  usePracticeTimer();
  const [run, setRun] = useState<{ kind: EarKind; level: number; n: number } | null>(null);
  if (!run) return <Menu onStart={(kind, level) => { void ensureAudio(); setRun({ kind, level, n: 0 }); }} />;
  return (
    <Series
      key={`${run.kind}-${run.level}-${run.n}`}
      kind={run.kind}
      level={run.level}
      onExit={() => setRun(null)}
      onNext={(level) => setRun({ kind: run.kind, level, n: 0 })}
      onReplay={() => setRun({ ...run, n: run.n + 1 })}
    />
  );
}
