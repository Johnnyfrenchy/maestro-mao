// Espace « Clavier & théorie » : parcours de leçons, Explorateur libre, exercices de rythme.
import { useState } from 'preact/hooks';
import { chaptersOf, findLesson } from '../../content';
import { GROOVES } from '../../content/keyboard/grooves';
import { LessonPlayer } from '../../components/LessonPlayer';
import { GrooveTrainer } from '../../components/GrooveTrainer';
import { PianoKeyboard } from '../../components/PianoKeyboard';
import { navigate } from '../../router';
import { complete, isDone } from '../../core/progress';
import { useAppState, useHeldNotes } from '../../core/hooks';
import { playNotes } from '../../core/audio';
import {
  CHORDS, ROMAN, SCALES, chordNotes, chordSymbol, diatonicTriad, identifyChord, pcName, pitchClass, scaleById, scaleNotes,
} from '../../core/theory';
import './keyboard.css';

const TABS = [
  { key: '', label: 'Parcours', path: '/clavier' },
  { key: 'explorer', label: 'Explorateur', path: '/clavier/explorer' },
  { key: 'rythme', label: 'Rythme', path: '/clavier/rythme' },
];

function Tabs({ active }: { active: string }) {
  return (
    <div class="kb-tabs" role="tablist">
      {TABS.map((t) => (
        <a key={t.key} href={`#${t.path}`} role="tab" aria-selected={active === t.key} class={`kb-tab ${active === t.key ? 'active' : ''}`}>
          {t.label}
        </a>
      ))}
    </div>
  );
}

function Header({ active }: { active: string }) {
  return (
    <header class="kb-header">
      <h1>Clavier & théorie</h1>
      <p class="muted">Apprends à penser en notes, en degrés et en accords, directement sur tes touches.</p>
      <Tabs active={active} />
    </header>
  );
}

function Path() {
  useAppState(); // se met à jour quand la progression change
  const chapters = chaptersOf('clavier');
  // Une leçon est débloquée si la précédente (tous chapitres confondus) est faite.
  const all = chapters.flatMap((c) => c.lessons);
  const unlocked = (id: string) => {
    const i = all.findIndex((l) => l.id === id);
    return i <= 0 || isDone(all[i - 1].id);
  };
  const firstTodo = all.find((l) => !isDone(l.id))?.id;
  return (
    <div class="grid">
      {chapters.map((ch) => {
        const done = ch.lessons.filter((l) => isDone(l.id)).length;
        return (
          <section key={ch.id} class="card kb-chapter">
            <div class="row" style={{ justifyContent: 'space-between' }}>
              <div>
                <h2>{ch.title}</h2>
                <p class="muted">{ch.subtitle}</p>
              </div>
              <span class="chip">{done}/{ch.lessons.length} leçons</span>
            </div>
            <div class="progress"><div style={{ width: `${(done / Math.max(1, ch.lessons.length)) * 100}%`, background: 'var(--keys)' }} /></div>
            <ol class="kb-path">
              {ch.lessons.map((l, i) => {
                const fait = isDone(l.id);
                const ouverte = unlocked(l.id);
                const state = fait ? 'done' : ouverte ? 'open' : 'locked';
                return (
                  <li key={l.id} class={`kb-step ${state}`}>
                    <span class="kb-bullet" aria-hidden="true">{fait ? '✓' : i + 1}</span>
                    <div class="kb-step-body">
                      <strong>{l.title}</strong>
                      <span class="muted small">{l.summary}</span>
                      <span class="row small muted">
                        <span>{l.minutes} min</span><span>·</span><span>{l.xp} XP</span>
                      </span>
                    </div>
                    <button
                      class={`btn ${l.id === firstTodo ? 'btn-primary' : ''}`}
                      disabled={!ouverte}
                      onClick={() => navigate(`/clavier/lecon/${l.id}`)}
                    >
                      {fait ? 'Rejouer' : ouverte ? (l.id === firstTodo ? 'Commencer' : 'Ouvrir') : 'Verrouillée'}
                    </button>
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

// ---- Explorateur ----

type Mode = 'scale' | 'chord';

function romanOf(degree: number, chordId: string): string {
  const base = ROMAN[degree];
  if (chordId === 'maj') return base;
  if (chordId === 'aug') return `${base}+`;
  if (chordId === 'dim') return `${base.toLowerCase()}°`;
  return base.toLowerCase();
}

function Explorer() {
  const [rootPc, setRootPc] = useState(0);
  const [mode, setMode] = useState<Mode>('scale');
  const [scaleId, setScaleId] = useState('major');
  const [chordId, setChordId] = useState('maj');
  const [inversion, setInversion] = useState(0);
  const [diaDeg, setDiaDeg] = useState<number | null>(null);
  const held = useHeldNotes();

  const root = 60 + rootPc;
  const scale = scaleById(scaleId);
  const hepta = scale.intervals.length === 7;
  const chord = CHORDS.find((c) => c.id === chordId)!;
  const maxInv = chord.intervals.length - 1;
  const inv = Math.min(inversion, maxInv);

  const diatonic = hepta ? Array.from({ length: 7 }, (_, d) => {
    const notes = diatonicTriad(root, scaleId, d);
    const id = identifyChord(notes);
    return { d, notes, roman: romanOf(d, id?.chord.id ?? 'maj'), name: id ? chordSymbol(id.rootPc, id.chord.id, 'fr') : '?' };
  }) : [];

  let shown: number[];
  if (mode === 'scale') shown = diaDeg !== null && hepta ? diatonic[diaDeg].notes : scaleNotes(root, scaleId);
  else shown = chordNotes(root, chordId, inv);

  const listen = () => {
    if (mode === 'scale' && diaDeg === null) playNotes(shown, { spread: 0.28, duration: 0.5 });
    else playNotes(shown, { duration: 1.5 });
  };
  const pickDegree = (d: number) => {
    setDiaDeg(d);
    playNotes(diatonic[d].notes, { duration: 1.5 });
  };

  // Reconnaissance en direct.
  const recognized = held.length >= 2 ? identifyChord(held) : null;
  const tonicPcs = scale.intervals.map((i) => pitchClass(root + i));
  const degreeOf = (pc: number) => tonicPcs.indexOf(pitchClass(pc));
  let live: string;
  if (!held.length) live = 'Joue une note ou un accord sur ton Launchkey (ou sur le clavier ci-dessus).';
  else if (held.length === 1) {
    const d = degreeOf(held[0]);
    live = `${pcName(held[0])}${hepta && d >= 0 ? ` : degré ${ROMAN[d]} de ${pcName(rootPc)} ${scale.name.toLowerCase()}` : d >= 0 ? ' : dans la gamme choisie' : ' : hors de la gamme choisie'}`;
  } else if (recognized) {
    const d = degreeOf(recognized.rootPc);
    const rn = hepta && d >= 0 ? romanOf(d, recognized.chord.id) : null;
    live = `${chordSymbol(recognized.rootPc, recognized.chord.id, 'fr')} (${recognized.chord.name})${rn ? ` : c'est le ${rn} de ${pcName(rootPc)} ${scale.name.toLowerCase()}` : d < 0 && hepta ? " : cet accord n'est pas diatonique ici" : ''}`;
  } else live = 'Accord non reconnu : essaie 3 notes en tierces (une note sur deux).';

  return (
    <div class="grid">
      <section class="card grid">
        <div class="row">
          <strong>Tonique</strong>
          {Array.from({ length: 12 }, (_, pc) => (
            <button key={pc} class={`chip kb-chip ${pc === rootPc ? 'selected' : ''}`} onClick={() => { setRootPc(pc); setDiaDeg(null); }}>{pcName(pc)}</button>
          ))}
        </div>
        <div class="row">
          <button class={`chip kb-chip ${mode === 'scale' ? 'selected' : ''}`} onClick={() => setMode('scale')}>Gamme</button>
          <button class={`chip kb-chip ${mode === 'chord' ? 'selected' : ''}`} onClick={() => setMode('chord')}>Accord</button>
          {mode === 'scale' ? (
            <select class="kb-select" value={scaleId} onChange={(e) => { setScaleId((e.target as HTMLSelectElement).value); setDiaDeg(null); }}>
              {SCALES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          ) : (
            <>
              <select class="kb-select" value={chordId} onChange={(e) => { setChordId((e.target as HTMLSelectElement).value); setInversion(0); }}>
                {CHORDS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <label class="row small muted">Renversement
                <select class="kb-select" value={inv} onChange={(e) => setInversion(Number((e.target as HTMLSelectElement).value))}>
                  {Array.from({ length: maxInv + 1 }, (_, k) => <option key={k} value={k}>{k === 0 ? 'Position fondamentale' : `${k}er renversement`.replace('2er', '2e')}</option>)}
                </select>
              </label>
            </>
          )}
          <button class="btn btn-primary" onClick={listen}>▶ Écouter</button>
        </div>
        <PianoKeyboard low={60} high={84} targets={shown} labels="targets" />
        <div class="small">
          {mode === 'scale' ? (
            <><strong>{pcName(rootPc)} {scale.name.toLowerCase()}</strong> : <span class="muted">{scale.mood}</span></>
          ) : (
            <><strong>{chordSymbol(rootPc, chordId, 'fr')}</strong> ({chord.name}) : {shown.map((n) => pcName(n)).join(' – ')}</>
          )}
        </div>
      </section>

      {mode === 'scale' && hepta && (
        <section class="card grid">
          <h3>Les degrés et leurs accords</h3>
          <div class="kb-degrees">
            {diatonic.map((x) => (
              <button key={x.d} class={`kb-degree ${diaDeg === x.d ? 'active' : ''}`} onClick={() => pickDegree(x.d)}>
                <span class="kb-roman">{x.roman}</span>
                <span>{pcName(root + scale.intervals[x.d])}</span>
                <span class="muted small">{x.name}</span>
              </button>
            ))}
          </div>
          <p class="muted small">Clique un accord pour l'écouter et le voir sur le clavier. {diaDeg !== null && <button class="btn" onClick={() => setDiaDeg(null)}>Revoir la gamme</button>}</p>
        </section>
      )}

      <section class="card grid">
        <h3>Ce que tu joues</h3>
        <div class="row">{held.length > 0 && held.map((n) => <span key={n} class="chip selected">{pcName(n)}</span>)}</div>
        <div class="feedback info">{live}</div>
      </section>
    </div>
  );
}

function Rhythm() {
  return (
    <div class="grid">
      <p class="muted">Des exercices pour sentir la pulsation. Chaque réussite te rapporte 15 XP, une seule fois.</p>
      {GROOVES.map((g) => (
        <section key={g.id} class="card grid">
          <div class="row" style={{ justifyContent: 'space-between' }}>
            <h3>{g.title}</h3>
            {isDone(`groove-${g.id}`) && <span class="chip badge-ok">Réussi</span>}
          </div>
          <GrooveTrainer groove={g} onPass={() => complete(`groove-${g.id}`, 15)} />
        </section>
      ))}
    </div>
  );
}

export function KeyboardSpace({ route }: { route: string[] }) {
  useAppState();
  const [sub, id] = route;
  if (sub === 'lecon' && id) {
    const found = findLesson(id);
    if (found) return <LessonPlayer key={id} lesson={found.lesson} onExit={() => navigate('/clavier')} />;
  }
  const active = sub === 'explorer' || sub === 'rythme' ? sub : '';
  return (
    <div class="kb-space">
      <Header active={active} />
      {active === 'explorer' ? <Explorer /> : active === 'rythme' ? <Rhythm /> : <Path />}
    </div>
  );
}
