// Entraîneur de rythme : des notes défilent vers une ligne de jeu, on les joue au bon moment.
import { useEffect, useRef, useState } from 'preact/hooks';
import * as Tone from 'tone';
import { Check, Flame, Play, Square, Star } from 'lucide-preact';
import type { Groove } from '../content/types';
import { ensureAudio, outputLatency } from '../core/audio';
import { midi } from '../core/midi';
import { getState } from '../core/storage';
import { midiToName } from '../core/theory';
import { PianoKeyboard } from './PianoKeyboard';
import { PadGrid } from './PadGrid';
import { DRUM_NAMES, drumNoteOf } from '../core/drums';
import { setDrumMode } from '../core/bridge';
import { usePracticeTimer } from '../core/practiceTimer';
import {
  JUDGEMENT_LABEL, WINDOWS, accuracy, bestStars, isPass, judgeTiming, masteryStars, nextTempo, noteScore, pickTarget, recordStars, velocityClass, velocityRespected,
  type Candidate, type Judgement,
} from './grooveLogic';
import './groove.css';

type Mode = 'wait' | 'tempo';
interface NoteState { done: boolean; judgement?: Judgement; velOk?: boolean; at: number; tries: number }
interface PassState { notes: NoteState[]; finalized: boolean }
interface LastFb { j: Judgement | 'info'; text: string }
interface PassResult { n: number; acc: number; stars: number; passed: boolean; raised?: number }

const LATENCY_KEY = 'maestro.latency';
const VISIBLE_BEATS = 5.5;
const FB_SECONDS = 0.7;

function readLatency(): number {
  const v = Number(localStorage.getItem(LATENCY_KEY));
  return Number.isFinite(v) ? v : 0;
}

interface Run {
  mode: Mode;
  exam: boolean;
  tempoPct: number;
  bpm: number;
  spb: number;
  t0: number;          // temps audio du temps 0 de la passe 0 (mode Tempo)
  pos: number;         // position en temps (mode Attente)
  lastT: number;
  curPass: number;     // mode Attente
  passes: Map<number, PassState>;
  nextClick: number;   // prochain temps entier à clicker
  passCount: number;
}

export function GrooveTrainer({ groove, onPass }: { groove: Groove; onPass: () => void }) {
  usePracticeTimer();
  const bpb = groove.beatsPerBar ?? 4;
  const L = groove.bars * bpb;
  const notes = [...groove.notes].sort((a, b) => a.beat - b.beat);
  const pitches = [...new Set(notes.map((x) => x.note))].sort((a, b) => b - a);
  const drums = !!groove.drums;
  /** Nom d'une note de l'exercice : son de batterie ou nom de note. */
  const nameOf = (n: number) => (drums ? DRUM_NAMES[n] ?? String(n) : midiToName(n, getState().settings.noteNames));

  const [mode, setMode] = useState<Mode>('wait');
  const [pct, setPct] = useState(100);
  const [exam, setExam] = useState(false);
  const [best, setBest] = useState(() => bestStars(groove.id));
  const [loop, setLoop] = useState(false);
  const [metro, setMetro] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [latency, setLatency] = useState(readLatency());
  const [fb, setFbRaw] = useState<LastFb | null>(null);
  const [fbSeq, setFbSeq] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  // Retour affiché + compteur de combo (perfect/good : +1 ; raté ou faux : retour à 0 ; en retard/en avance : inchangé).
  const setFb = (v: LastFb | null) => {
    setFbRaw(v);
    setFbSeq((n) => n + 1);
    if (!v) { setCombo(0); return; }
    if (v.j === 'perfect' || v.j === 'good') setCombo((c) => { const n = c + 1; setBestCombo((b) => Math.max(b, n)); return n; });
    else if (v.j === 'miss' || v.j === 'wrong') setCombo(0);
  };
  const [result, setResult] = useState<PassResult | null>(null);
  const [target, setTarget] = useState<number[]>([]);

  // Les valeurs lues dans la boucle d'animation et les callbacks passent par une ref (évite les fermetures périmées).
  const live = useRef({ nameOf, mode, exam, pct, loop, metro, playing, latency, notes, groove, L, bpb, pitches, onPass });
  live.current = { nameOf, mode, exam, pct, loop, metro, playing, latency, notes, groove, L, bpb, pitches, onPass };
  const run = useRef<Run | null>(null);
  const passedOnce = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const clickSynth = useRef<Tone.Synth | null>(null);
  const targetKey = useRef('');

  const bpmNow = () => Math.round((groove.bpm * pct) / 100);

  const getPass = (r: Run, p: number): PassState => {
    let s = r.passes.get(p);
    if (!s) {
      s = { notes: live.current.notes.map(() => ({ done: false, at: 0, tries: 0 })), finalized: false };
      r.passes.set(p, s);
    }
    return s;
  };

  const stop = () => {
    run.current = null;
    setPlaying(false);
    setTarget([]);
    targetKey.current = '';
  };

  const start = async () => {
    await ensureAudio();
    if (!clickSynth.current) {
      clickSynth.current = new Tone.Synth({
        oscillator: { type: 'square' },
        envelope: { attack: 0.001, decay: 0.03, sustain: 0, release: 0.02 },
        volume: -14,
      }).toDestination();
    }
    const bpm = Math.round((groove.bpm * pct) / 100);
    const spb = 60 / bpm;
    const now = Tone.immediate();
    run.current = {
      mode, exam: mode === 'tempo' && exam, tempoPct: pct, bpm, spb,
      t0: now + 0.15 + bpb * spb, // une mesure de décompte
      pos: -1, lastT: now, curPass: 0,
      passes: new Map(), nextClick: -bpb, passCount: 0,
    };
    setResult(null);
    setFb(null);
    setBestCombo(0);
    setPlaying(true);
  };

  const flash = (j: Judgement, extra = '') => setFb({ j, text: JUDGEMENT_LABEL[j] + extra });

  const finalize = (r: Run, p: number) => {
    const ps = getPass(r, p);
    if (ps.finalized) return;
    ps.finalized = true;
    const scores = ps.notes.map((s) => {
      if (r.mode === 'wait') return s.tries > 0 ? 0.4 : 1;
      return noteScore(s.judgement ?? 'miss', s.velOk ?? true);
    });
    const acc = accuracy(scores);
    r.passCount++;
    const passed = isPass({ mode: r.mode, tempoPct: r.tempoPct, acc, pass: live.current.groove.pass ?? 0.8 });
    const stars = masteryStars({ mode: r.mode, tempoPct: r.tempoPct, exam: r.exam, acc });
    setBest(recordStars(live.current.groove.id, stars));
    if (r.mode === 'tempo') {
      // Tempo qui monte tout seul après un passage réussi (hors boucle, pour ne pas changer en cours de route).
      const np = live.current.loop ? r.tempoPct : nextTempo(r.tempoPct, acc);
      if (np !== r.tempoPct) setPct(np);
      setResult({ n: r.passCount, acc, stars, passed, raised: np !== r.tempoPct ? np : undefined });
    } else setFb({ j: 'info', text: stars > 0 ? 'Passage terminé : 1 étoile. Passe en mode Tempo pour la suite !' : 'Passage terminé, bien joué !' });
    if (passed && !passedOnce.current) {
      passedOnce.current = true;
      live.current.onPass();
    }
    if (!live.current.loop) stop();
  };

  // Entrées MIDI / clavier écran / clavier ordinateur
  useEffect(() => {
    const off = midi.events.on((ev) => {
      if (ev.type !== 'noteon') return;
      const r = run.current;
      const lv = live.current;
      if (!r) return;
      // Batterie : la note reçue (pad canal 10 ou touche) devient un son de Drum Rack.
      const note = lv.groove.drums ? drumNoteOf(ev) : ev.note;
      if (note === null) return;
      const played = Tone.immediate() - outputLatency() - lv.latency / 1000;

      if (r.mode === 'wait') {
        const ps = getPass(r, r.curPass);
        const firstIdx = ps.notes.findIndex((s) => !s.done);
        if (firstIdx < 0) return;
        const beat = lv.notes[firstIdx].beat;
        const idx = lv.notes.findIndex((n, i) => !ps.notes[i].done && n.beat === beat && n.note === note);
        if (idx < 0) {
          ps.notes[firstIdx].tries++;
          setFb({ j: 'wrong', text: `${lv.groove.drums ? 'Mauvais pad' : 'Fausse note'}, vise ${lv.nameOf(lv.notes[firstIdx].note)}` });
          return;
        }
        const ns = ps.notes[idx];
        ns.done = true; ns.at = played; ns.judgement = 'perfect';
        const wantV = lv.notes[idx].velocity;
        ns.velOk = velocityRespected(wantV, ev.velocity);
        setFb({ j: 'perfect', text: 'Parfait' + (ns.velOk ? '' : ` (${velText(wantV, ev.velocity)})`) });
        return;
      }

      const playedBeat = (played - r.t0) / r.spb;
      const cands: Candidate[] = [];
      const cp = Math.floor(playedBeat / lv.L);
      for (let q = Math.max(0, cp - 1); q <= cp + 1; q++) {
        if (q > 0 && !lv.loop) break;
        const ps = getPass(r, q);
        lv.notes.forEach((n, i) => cands.push({ id: q * 10000 + i, beat: q * lv.L + n.beat, note: n.note, done: ps.notes[i].done }));
      }
      const pick = pickTarget(cands, note, playedBeat, r.spb);
      if (!pick) { setFb({ j: 'info', text: 'Pas de note à jouer ici, patience…' }); return; }
      const q = Math.floor(pick.id / 10000), i = pick.id % 10000;
      const ns = getPass(r, q).notes[i];
      ns.done = true; ns.at = Tone.immediate();
      if (pick.kind === 'wrong') {
        ns.judgement = 'wrong';
        setFb({ j: 'wrong', text: `${lv.groove.drums ? 'Mauvais pad' : 'Fausse note'} : ${lv.nameOf(note)} au lieu de ${lv.nameOf(lv.notes[i].note)}` });
        return;
      }
      const j = judgeTiming(pick.deltaMs);
      ns.judgement = j;
      const wantV = lv.notes[i].velocity;
      ns.velOk = velocityRespected(wantV, ev.velocity);
      const ms = Math.round(pick.deltaMs);
      flash(j, (j === 'perfect' ? '' : ` (${ms > 0 ? '+' : ''}${ms} ms)`) + (ns.velOk ? '' : ` — ${velText(wantV, ev.velocity)}`));
    });
    return off;
  }, []);

  // Boucle d'animation + planification du métronome
  useEffect(() => {
    let raf = 0;
    const cs = getComputedStyle(document.documentElement);
    const col = (n: string, d: string) => cs.getPropertyValue(n).trim() || d;
    const C = {
      accent: col('--accent', '#5b5bf0'), ok: col('--ok', '#22a06b'), err: col('--err', '#e5484d'), warn: col('--warn', '#e5a50a'),
      surface: col('--surface', '#fff'), border: col('--border', '#e3e6ef'), text: col('--text', '#1c2033'), text2: col('--text-2', '#5b6178'),
    };
    const jColor: Record<string, string> = { perfect: '#3df5a8', good: '#5fe0a6', early: '#ffd166', late: '#ffd166', miss: '#ff6b6b', wrong: '#ff6b6b' };
    const NEON = ['#ff4d8d', '#ffb020', '#2de2a6', '#4cc9ff', '#a96dff', '#ff7a2f'];
    const FONT = '"Outfit Variable", "Inter Variable", system-ui, sans-serif';

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const cv = canvasRef.current;
      if (!cv) return;
      const lv = live.current;
      const rows = Math.max(1, lv.pitches.length);
      const rowH = 38, top = 26;
      const cssW = cv.clientWidth || 600, cssH = top + rows * rowH + 8;
      const dpr = window.devicePixelRatio || 1;
      if (cv.width !== Math.round(cssW * dpr) || cv.height !== Math.round(cssH * dpr)) {
        cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr); cv.style.height = `${cssH}px`;
      }
      const g = cv.getContext('2d');
      if (!g) return;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, cssW, cssH);

      const gutter = lv.groove.drums ? 104 : 64, hitX = gutter + 40;
      const ppb = (cssW - hitX) / VISIBLE_BEATS;
      const r = run.current;
      const now = Tone.immediate();

      // Position courante en temps
      let pos = -1;
      let count = 0; // temps de décompte restants (1..bpb), 0 sinon
      if (r) {
        if (r.mode === 'tempo') {
          pos = (now - r.t0) / r.spb;
          if (pos < 0) count = Math.ceil(-pos);
          // Métronome : planifie en avance
          while (r.t0 + r.nextClick * r.spb < now + 0.12) {
            const t = r.t0 + r.nextClick * r.spb;
            const beatInBar = ((r.nextClick % lv.bpb) + lv.bpb) % lv.bpb;
            if (t >= now - 0.02 && (r.nextClick < 0 || lv.metro) && (lv.loop || r.nextClick < lv.L)) {
              clickSynth.current?.triggerAttackRelease(beatInBar === 0 ? 'C6' : 'G5', 0.02, Math.max(t, now));
            }
            r.nextClick++;
          }
          // Notes ratées et fin de passage
          const maxBeats = (WINDOWS.max / 1000) / r.spb;
          const cp = Math.floor(pos / lv.L);
          for (let q = Math.max(0, cp - 1); q <= cp; q++) {
            if (q > 0 && !lv.loop) break;
            const ps = getPass(r, q);
            if (ps.finalized) continue;
            lv.notes.forEach((n, i) => {
              const s = ps.notes[i];
              if (!s.done && pos > q * lv.L + n.beat + maxBeats) { s.done = true; s.judgement = 'miss'; s.at = now; setFb({ j: 'miss', text: 'Raté' }); }
            });
            if (pos > (q + 1) * lv.L + maxBeats) finalize(r, q);
          }
        } else {
          const dt = Math.min(0.1, now - r.lastT);
          r.lastT = now;
          const ps = getPass(r, r.curPass);
          const first = ps.notes.findIndex((s) => !s.done);
          const limit = first >= 0 ? r.curPass * lv.L + lv.notes[first].beat : (r.curPass + 1) * lv.L;
          const next = r.pos + dt * (r.bpm / 60);
          r.pos = next > limit ? Math.max(r.pos, limit) : next; // s'arrête sur la note attendue
          pos = r.pos;
          if (first < 0 && pos >= (r.curPass + 1) * lv.L) {
            finalize(r, r.curPass);
            if (run.current === r) r.curPass++;
          }
        }
        // Cibles du clavier
        const cp = r.mode === 'tempo' ? Math.max(0, Math.floor(pos / lv.L)) : r.curPass;
        const ps = getPass(r, Math.min(cp, lv.loop ? cp : 0));
        const nextI = ps.notes.findIndex((s) => !s.done);
        const tgt = nextI >= 0 ? lv.notes.filter((n, i) => !ps.notes[i].done && n.beat === lv.notes[nextI].beat).map((n) => n.note) : [];
        const shown = r.exam ? [] : tgt;
        const key = shown.join(',');
        if (key !== targetKey.current) { targetKey.current = key; setTarget(shown); }
        // Nettoyage
        for (const k of r.passes.keys()) if (k < cp - 2) r.passes.delete(k);
      }

      // --- Dessin ---
      const rowY = (note: number) => top + lv.pitches.indexOf(note) * rowH;
      const lang = getState().settings.noteNames;
      g.font = `700 14px ${FONT}`;
      g.textBaseline = 'middle';
      lv.pitches.forEach((p, i) => {
        const y = top + i * rowH;
        g.fillStyle = i % 2 ? 'rgba(255,255,255,0.025)' : 'rgba(255,255,255,0.055)';
        g.fillRect(gutter, y, cssW - gutter, rowH);
        g.fillStyle = NEON[i % NEON.length]; g.beginPath(); g.arc(18, y + rowH / 2, 4, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#c4c8ee'; g.textAlign = 'left';
        g.fillText(lv.groove.drums ? DRUM_NAMES[p] ?? String(p) : midiToName(p, lang), 30, y + rowH / 2);
      });
      // Lignes de temps
      const firstBeat = Math.floor(pos);
      for (let b = firstBeat - 1; b < pos + VISIBLE_BEATS + 1; b++) {
        const x = hitX + (b - pos) * ppb;
        if (x < gutter || x > cssW) continue;
        const inLoop = ((b % lv.L) + lv.L) % lv.L;
        g.strokeStyle = inLoop % lv.bpb === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.09)';
        g.lineWidth = inLoop % lv.bpb === 0 ? 1.5 : 1;
        g.beginPath(); g.moveTo(x, top); g.lineTo(x, top + rows * rowH); g.stroke();
      }
      // Notes
      const firstPass = Math.max(0, Math.floor(pos / lv.L) - 1);
      const lastPass = lv.loop || !r ? firstPass + 2 : 0;
      for (let q = firstPass; q <= (r ? lastPass : 0); q++) {
        if (q > 0 && !lv.loop && r) break;
        const ps = r ? getPass(r, q) : null;
        lv.notes.forEach((n, i) => {
          const s = ps?.notes[i];
          const x = hitX + (q * lv.L + n.beat - pos) * ppb;
          const w = Math.max(24, (n.len ?? 0.5) * ppb * 0.9);
          if (x + w < gutter || x > cssW) return;
          if (r?.exam && !s?.done) return; // mode Examen : les notes à venir sont cachées
          const y = rowY(n.note) + 5, h = rowH - 10;
          const age = s?.done ? now - s.at : 99;
          const rowI = lv.pitches.indexOf(n.note);
          let fill = NEON[rowI % NEON.length], alpha = 1;
          if (s?.done && s.judgement) {
            fill = jColor[s.judgement] ?? fill;
            alpha = s.judgement === 'miss' || s.judgement === 'wrong' ? 0.45 : Math.max(0, 1 - age / 1.2);
          }
          if (alpha <= 0.02) return;
          g.save();
          g.beginPath(); g.rect(gutter, 0, cssW - gutter, cssH); g.clip();
          g.globalAlpha = alpha;
          const grad = g.createLinearGradient(x, y, x, y + h);
          grad.addColorStop(0, '#ffffffb0'); grad.addColorStop(0.18, fill); grad.addColorStop(1, fill);
          g.shadowColor = fill; g.shadowBlur = s?.done ? 6 : 14;
          g.fillStyle = grad;
          g.beginPath(); g.roundRect(x, y, w, h, 12); g.fill();
          g.shadowBlur = 0;
          if (n.velocity) {
            g.fillStyle = '#1a1b33'; g.font = `800 11px ${FONT}`; g.textAlign = 'left';
            g.fillText(n.velocity === 'hard' ? 'fort' : n.velocity === 'soft' ? 'doux' : 'moyen', x + 7, y + h / 2);
          }
          g.restore();
          if (s?.done && s.judgement && age < FB_SECONDS) {
            g.save();
            g.globalAlpha = 1 - age / FB_SECONDS;
            g.fillStyle = jColor[s.judgement]; g.font = `800 15px ${FONT}`; g.textAlign = 'center';
            g.fillText(JUDGEMENT_LABEL[s.judgement], hitX + 30, y - 6 - age * 18);
            g.restore();
          }
        });
      }
      // Ligne de jeu
      g.save();
      g.shadowColor = '#7df9ff'; g.shadowBlur = 16;
      g.strokeStyle = '#e9fdff'; g.lineWidth = 4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(hitX, top - 6); g.lineTo(hitX, top + rows * rowH + 4); g.stroke();
      g.restore();
      // Décompte
      if (r && count > 0) {
        g.fillStyle = '#fff'; g.font = `800 52px ${FONT}`; g.textAlign = 'center';
        g.shadowColor = '#7df9ff'; g.shadowBlur = 18;
        g.fillText(String(count), (cssW + hitX) / 2, top + (rows * rowH) / 2);
      } else if (!r) {
        g.fillStyle = '#aab0d8'; g.font = `600 14px ${FONT}`; g.textAlign = 'center';
        g.fillText('Appuie sur Lecture pour commencer', (cssW + hitX) / 2, 13);
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Batterie : tant que l'exercice est affiché, le clavier joue des sons de batterie.
  useEffect(() => {
    if (!drums) return;
    setDrumMode(true);
    return () => setDrumMode(false);
  }, [drums]);

  // Nettoyage à la sortie
  useEffect(() => () => { run.current = null; clickSynth.current?.dispose(); clickSynth.current = null; }, []);
  // Changement d'exercice : tout remettre à zéro
  useEffect(() => { stop(); passedOnce.current = false; setResult(null); setFb(null); setBest(bestStars(groove.id)); }, [groove.id]);

  const changeLatency = (v: number) => {
    const c = Math.max(-300, Math.min(300, Math.round(v) || 0));
    setLatency(c);
    localStorage.setItem(LATENCY_KEY, String(c));
  };

  const hasDyn = notes.some((n) => n.velocity);
  const stars = result?.stars ?? 0;

  return (
    <div class="groove card">
      <div class="groove-controls">
        <button class={`btn ${playing ? 'btn-err' : 'btn-keys'}`} onClick={() => (playing ? stop() : start())}>{playing ? <><Square size={15} fill="currentColor" /> Stop</> : <><Play size={16} fill="currentColor" /> Lecture</>}</button>
        <button class={`chip ${mode === 'wait' ? 'selected' : ''}`} disabled={playing} onClick={() => setMode('wait')} title="Le défilement attend la bonne note">Attente</button>
        <button class={`chip ${mode === 'tempo' ? 'selected' : ''}`} disabled={playing} onClick={() => setMode('tempo')} title="Ça défile au tempo, chaque note est jugée">Tempo</button>
        <button class={`chip ${exam && mode === 'tempo' ? 'selected' : ''}`} disabled={playing || mode === 'wait'} onClick={() => setExam(!exam)} title="Les notes à venir sont cachées : tu joues de mémoire (3e étoile)">Examen</button>
        <button class={`chip ${loop ? 'selected' : ''}`} onClick={() => setLoop(!loop)}>Boucle</button>
        <button class={`chip ${metro ? 'selected' : ''}`} disabled={mode === 'wait'} onClick={() => setMetro(!metro)}>Métronome</button>
      </div>
      <div class="groove-controls">
        <label class="groove-tempo">
          Tempo
          <input type="range" min={50} max={120} step={5} value={pct} disabled={playing} onInput={(e) => setPct(Number((e.target as HTMLInputElement).value))} />
          <strong>{bpmNow()} BPM</strong> <span class="muted">({pct} %)</span>
        </label>
        <span class="spacer" />
        <label class="groove-tempo" title="Si tes notes sont toujours en retard, augmente cette valeur (en ms).">
          Calibration
          <input type="number" value={latency} min={-300} max={300} step={5} onChange={(e) => changeLatency(Number((e.target as HTMLInputElement).value))} /> ms
        </label>
      </div>

      <div class="groove-stage">
        <canvas ref={canvasRef} aria-label="Autoroute des notes" />
        {playing && combo >= 2 && <div class="groove-combo" key={combo}><Flame size={18} fill="currentColor" /> Combo <strong>×{combo}</strong></div>}
        {playing && fb && fb.j !== 'info' && <div class={`groove-pop ${fb.j}`} key={fbSeq}>{fb.text}</div>}
      </div>

      <div class="groove-status">
        {fb ? <div class={`feedback ${fb.j === 'info' ? 'info' : fb.j}`}>{fb.text}</div>
          : <div class="feedback info">{mode === 'wait' ? 'Mode Attente : prends ton temps, ça défile quand tu joues juste.' : 'Mode Tempo : un décompte d’une mesure, puis joue sur la ligne.'}</div>}
        {result && (
          <>
            <span class="groove-score">{Math.round(result.acc * 100)} %</span>
            <span class="groove-stars" aria-label={`${stars} étoiles sur 3`}>
              {[1, 2, 3].map((i) => <Star key={i} size={30} class={i <= stars ? 'on pop' : 'off'} fill={i <= stars ? '#ffb020' : 'none'} style={{ animationDelay: `${i * 0.12}s` }} />)}
            </span>
            {bestCombo >= 2 && <span class="chip gold"><Flame size={14} fill="currentColor" /> Meilleur combo ×{bestCombo}</span>}
            {result.passed && <span class="chip selected chips-ok"><Check size={14} strokeWidth={3.5} /> Exercice validé</span>}
          </>
        )}
      </div>
      {result && !result.passed && mode === 'tempo' && (
        <p class="muted">Pour valider : {Math.round((groove.pass ?? 0.8) * 100)} % de précision, au tempo cible ({groove.bpm} BPM) ou plus vite.</p>
      )}
      {result?.raised && <p class="muted">Bien joué : le tempo monte à {result.raised} % pour le prochain passage.</p>}
      <p class="muted small groove-mastery">
        Record : {[1, 2, 3].map((i) => <Star key={i} size={13} fill={i <= best ? '#ffb020' : 'none'} class={i <= best ? 'on' : 'off'} />)}{' '}
        {best === 0 ? '1 étoile en jouant le passage, même en mode Attente.'
          : best === 1 ? '2e étoile : mode Tempo avec 90 % de précision (le tempo peut être réduit).'
          : best === 2 ? '3e étoile : mode Tempo + Examen (notes cachées), au tempo cible, avec 90 %.'
          : 'Maîtrisé : trois étoiles !'}
      </p>
      {hasDyn && <p class="muted">Les étiquettes « fort / doux » indiquent la nuance. {drums ? 'Sur les pads, frappe plus ou moins fort. À l’écran, tape plus bas sur le pad pour jouer plus fort. Au clavier de l’ordinateur : Maj = fort, Verr. Maj = doux.' : 'Sur ton Launchkey, frappe plus ou moins fort. Au clavier de l’ordinateur : Maj = fort, Verr. Maj = doux. À l’écran, la nuance est toujours moyenne.'}</p>}

      <div class="groove-piano">
        {drums
          ? <PadGrid targets={target} used={pitches} />
          : <PianoKeyboard low={Math.min(48, Math.min(...pitches) - 2)} high={Math.max(72, Math.max(...pitches) + 2)} targets={target} labels="targets" />}
      </div>
    </div>
  );
}

function velText(want: ReturnType<typeof velocityClass> | undefined, v: number): string {
  const got = velocityClass(v);
  const name = { soft: 'doux', medium: 'moyen', hard: 'fort' } as const;
  return want ? `nuance ${name[got]} au lieu de ${name[want]}` : '';
}
