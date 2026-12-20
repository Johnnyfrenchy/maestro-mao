// Moteur audio : piano échantillonné (Salamander Grand Piano, CC-BY 3.0) via Tone.js.
import * as Tone from 'tone';
import { midiToToneName } from './theory';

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
/** Coupe le silence du début d'un échantillon (10 à 30 ms sur ces MP3) : la note sonne dès l'appui. */
function trimLeadingSilence(buf: AudioBuffer): AudioBuffer {
  const ch0 = buf.getChannelData(0);
  let peak = 0;
  for (let i = 0; i < ch0.length; i++) peak = Math.max(peak, Math.abs(ch0[i]));
  const th = peak * 0.01;
  let start = 0;
  while (start < ch0.length && Math.abs(ch0[start]) < th) start++;
  start = Math.max(0, start - Math.round(buf.sampleRate * 0.001)); // garde 1 ms avant l'attaque
  if (start === 0) return buf;
  const raw = Tone.getContext().rawContext as BaseAudioContext;
  const out = raw.createBuffer(buf.numberOfChannels, buf.length - start, buf.sampleRate);
  for (let c = 0; c < buf.numberOfChannels; c++) out.copyToChannel(buf.getChannelData(c).subarray(start), c);
  return out;
}

/** À appeler après un geste utilisateur (contrainte des navigateurs pour l'audio). */
export async function ensureAudio(): Promise<void> {
  if (Tone.getContext().state !== 'running') await Tone.start();
  if (!limiter) applyVolume();
  if (!loading) {
    loading = new Promise<void>((resolve) => {
      const urls = sampleUrls();
      const buffers = new Tone.ToneAudioBuffers({
        urls, baseUrl: './samples/piano/',
        onload: () => {
          const trimmed: Record<string, AudioBuffer> = {};
          for (const note of Object.keys(urls)) {
            const b = buffers.get(note).get();
            if (b) trimmed[note] = trimLeadingSilence(b);
          }
          const reverb = new Tone.Reverb({ decay: 2.2, wet: 0.18 }).toDestination();
          sampler = new Tone.Sampler({ urls: trimmed, release: 1.2, onload: () => resolve() }).connect(reverb);
          // Les échantillons Salamander sont enregistrés bas : on remonte le piano (le limiteur général évite la saturation).
          sampler.volume.value = 8;
          if (sampler.loaded) resolve();
        },
      });
    });
  }
  return loading;
}

// Volume général de l'interface (exemples, métronome, piano classique), avec un limiteur pour ne jamais saturer.
let limiter: Tone.Limiter | null = null;
let masterVolume = Number(typeof localStorage !== 'undefined' ? localStorage.getItem('maestro.volume') ?? '1' : '1') || 1;
function applyVolume() {
  if (!limiter) { limiter = new Tone.Limiter(-1); Tone.getDestination().chain(limiter); }
  Tone.getDestination().volume.value = masterVolume <= 0.001 ? -Infinity : 20 * Math.log10(masterVolume);
}
export const getMasterVolume = () => masterVolume;
/** Volume général, de 0 à 2 (1 = normal). */
export function setMasterVolume(v: number) {
  masterVolume = Math.max(0, Math.min(2, v));
  localStorage.setItem('maestro.volume', String(masterVolume));
  applyVolume();
}

/** Latence de l'audio telle que mesurée par le système (ms), pour les Réglages. */
export function audioLatencyMs(): { base: number; output: number } {
  const raw = Tone.getContext().rawContext as AudioContext;
  return { base: Math.round((raw.baseLatency || 0) * 1000), output: Math.round((raw.outputLatency || 0) * 1000) };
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
  sampler.triggerAttack(midiToToneName(midi), Tone.immediate(), vel(velocity));
}

export function noteOff(midi: number) {
  if (!sampler?.loaded) return;
  sampler.triggerRelease(midiToToneName(midi), Tone.immediate());
}

/** Joue des notes ensemble (accord) ou en arpège (`spread` en secondes entre chaque note). */
export async function playNotes(midis: number[], opts: { duration?: number; spread?: number; velocity?: number } = {}) {
  await ensureAudio();
  const { duration = 1.2, spread = 0, velocity = 85 } = opts;
  const t0 = Tone.now() + 0.05;
  midis.forEach((m, i) => sampler!.triggerAttackRelease(midiToToneName(m), duration, t0 + i * spread, vel(velocity)));
}

/** Joue une suite d'accords (progression), chacun pendant `beat` secondes. */
export async function playSequence(chords: number[][], beat = 1.0) {
  await ensureAudio();
  const t0 = Tone.now() + 0.05;
  chords.forEach((notes, i) => notes.forEach((m) => sampler!.triggerAttackRelease(midiToToneName(m), beat * 0.95, t0 + i * beat, vel(80))));
}

/** Accès au piano échantillonné pour les moteurs qui programment leurs propres notes (Atelier). */
export function getPiano(): Tone.Sampler | null {
  return sampler;
}
