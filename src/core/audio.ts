// Moteur audio : piano échantillonné (Salamander Grand Piano, CC-BY 3.0) via Tone.js.
import * as Tone from 'tone';
import { midiToName } from './theory';

let sampler: Tone.Sampler | null = null;
let loading: Promise<void> | null = null;

function sampleUrls(): Record<string, string> {
  const urls: Record<string, string> = {};
  for (let o = 1; o <= 7; o++) {
    urls[`C${o}`] = `C${o}.mp3`;
    urls[`D#${o}`] = `Ds${o}.mp3`;
    urls[`F#${o}`] = `Fs${o}.mp3`;
    urls[`A${o}`] = `A${o}.mp3`;
  }
  urls['A0'] = 'A0.mp3';
  urls['C8'] = 'C8.mp3';
  return urls;
}

/** À appeler après un geste utilisateur (contrainte des navigateurs pour l'audio). */
export async function ensureAudio(): Promise<void> {
  if (Tone.getContext().state !== 'running') await Tone.start();
  if (!loading) {
    loading = new Promise<void>((resolve) => {
      const reverb = new Tone.Reverb({ decay: 2.2, wet: 0.18 }).toDestination();
      sampler = new Tone.Sampler({
        urls: sampleUrls(),
        baseUrl: './samples/piano/',
        release: 1.2,
        onload: () => resolve(),
      }).connect(reverb);
    });
  }
  return loading;
}

export function isAudioReady(): boolean {
  return !!sampler?.loaded;
}

const vel = (v: number) => Math.max(0.05, Math.min(1, v / 127));

/** Latence de sortie audio mesurée par le système (en secondes), pour recaler le jugement du rythme. */
export function outputLatency(): number {
  const raw = Tone.getContext().rawContext as AudioContext;
  return (raw.outputLatency || raw.baseLatency || 0);
}

// Notes jouées en direct : Tone.immediate() (et pas Tone.now(), qui ajoute 100 ms d'anticipation).
export function noteOn(midi: number, velocity = 90) {
  if (!sampler?.loaded) return;
  sampler.triggerAttack(midiToName(midi), Tone.immediate(), vel(velocity));
}

export function noteOff(midi: number) {
  if (!sampler?.loaded) return;
  sampler.triggerRelease(midiToName(midi), Tone.immediate());
}

/** Joue des notes ensemble (accord) ou en arpège (`spread` en secondes entre chaque note). */
export async function playNotes(midis: number[], opts: { duration?: number; spread?: number; velocity?: number } = {}) {
  await ensureAudio();
  const { duration = 1.2, spread = 0, velocity = 85 } = opts;
  const t0 = Tone.now() + 0.05;
  midis.forEach((m, i) => sampler!.triggerAttackRelease(midiToName(m), duration, t0 + i * spread, vel(velocity)));
}

/** Joue une suite d'accords (progression), chacun pendant `beat` secondes. */
export async function playSequence(chords: number[][], beat = 1.0) {
  await ensureAudio();
  const t0 = Tone.now() + 0.05;
  chords.forEach((notes, i) => notes.forEach((m) => sampler!.triggerAttackRelease(midiToName(m), beat * 0.95, t0 + i * beat, vel(80))));
}

/** Accès au piano échantillonné pour les moteurs qui programment leurs propres notes (Atelier). */
export function getPiano(): Tone.Sampler | null {
  return sampler;
}
