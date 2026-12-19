// Aperçu en boucle de l'Atelier : piano (accords), synthé de basse, synthé de mélodie, métronome optionnel.
import * as Tone from 'tone';
import { ensureAudio, getPiano } from '../../core/audio';
import { midiToToneName } from '../../core/theory';
import type { NoteEvent, TrackId } from '../../core/compose';

export interface PreviewOpts {
  events: NoteEvent[];
  bpm: number;
  bars: number;
  mutes: Record<TrackId, boolean>;
  metronome: boolean;
  onBar: (bar: number) => void;
}

let bass: Tone.MonoSynth | null = null;
let lead: Tone.PolySynth | null = null;
let click: Tone.MembraneSynth | null = null;
let part: Tone.Part | null = null;
let clicks: Tone.Part | null = null;
let bars: Tone.Part | null = null;
let live: PreviewOpts | null = null;

function ensureSynths() {
  if (bass) return;
  bass = new Tone.MonoSynth({
    oscillator: { type: 'sawtooth' },
    filter: { type: 'lowpass', Q: 2, rolloff: -24 },
    envelope: { attack: 0.01, decay: 0.2, sustain: 0.6, release: 0.15 },
    filterEnvelope: { attack: 0.01, decay: 0.2, sustain: 0.3, baseFrequency: 160, octaves: 2.6 },
    volume: -8,
  }).toDestination();
  const delay = new Tone.FeedbackDelay({ delayTime: '8n.', feedback: 0.25, wet: 0.2 }).toDestination();
  lead = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'triangle' },
    envelope: { attack: 0.02, decay: 0.15, sustain: 0.5, release: 0.35 },
    volume: -7,
  }).connect(delay);
  lead.connect(Tone.getDestination());
  click = new Tone.MembraneSynth({ pitchDecay: 0.01, octaves: 2, envelope: { attack: 0.001, decay: 0.08, sustain: 0, release: 0.05 }, volume: -14 }).toDestination();
}

function disposeParts() {
  for (const p of [part, clicks, bars]) { p?.stop(0); p?.dispose(); }
  part = clicks = bars = null;
}

function build(o: PreviewOpts) {
  disposeParts();
  const spb = 60 / o.bpm;
  const total = o.bars * 4 * spb;
  part = new Tone.Part((time, e: NoteEvent) => {
    if (!live || live.mutes[e.track]) return;
    const v = e.velocity / 127;
    const dur = Math.max(0.05, e.len * spb);
    if (e.track === 'chords') getPiano()?.triggerAttackRelease(midiToToneName(e.note), dur, time, v);
    else if (e.track === 'bass') bass?.triggerAttackRelease(Tone.Frequency(e.note, 'midi').toFrequency(), dur, time, v);
    else lead?.triggerAttackRelease(Tone.Frequency(e.note, 'midi').toFrequency(), dur, time, v);
  }, o.events.map((e) => [e.beat * spb, e] as [number, NoteEvent]));
  part.loop = true; part.loopEnd = total; part.start(0);
  clicks = new Tone.Part((time, accent: boolean) => {
    if (live?.metronome) click?.triggerAttackRelease(accent ? 'G5' : 'C5', 0.05, time, accent ? 0.9 : 0.5);
  }, Array.from({ length: o.bars * 4 }, (_, i) => [i * spb, i % 4 === 0] as [number, boolean]));
  clicks.loop = true; clicks.loopEnd = total; clicks.start(0);
  bars = new Tone.Part((time, bar: number) => {
    Tone.getDraw().schedule(() => live?.onBar(bar), time);
  }, Array.from({ length: o.bars }, (_, i) => [i * 4 * spb, i] as [number, number]));
  bars.loop = true; bars.loopEnd = total; bars.start(0);
}

export async function startPreview(o: PreviewOpts) {
  await ensureAudio();
  ensureSynths();
  live = o;
  const t = Tone.getTransport();
  t.stop(); t.cancel();
  build(o);
  t.start('+0.08');
}

/** Met à jour le contenu en cours de lecture (le tempo ou la grille changent : on repart du début). */
export function updatePreview(o: PreviewOpts) {
  live = o;
  const t = Tone.getTransport();
  const spb = 60 / o.bpm;
  const pos = t.seconds % (o.bars * 4 * spb);
  const wasRunning = t.state === 'started';
  build(o);
  if (wasRunning) t.seconds = Number.isFinite(pos) ? pos : 0;
}

export function setLive(o: PreviewOpts) { live = o; }

export function stopPreview() {
  const t = Tone.getTransport();
  t.stop(); t.cancel();
  disposeParts();
  live = null;
  getPiano()?.releaseAll();
  bass?.triggerRelease();
  lead?.releaseAll();
}
