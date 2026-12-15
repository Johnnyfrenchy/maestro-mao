// Exercices de batterie aux pads (Launchkey en mode Drum, canal 10). Les notes sont celles d'un Drum Rack de Live.
import type { Groove, GrooveNote } from '../types';
import { DRUM } from '../../core/drums';

const { kick, snare, clap, closedHat: hat, openHat: oh, lowTom, highTom, crash } = DRUM;
const n = (beat: number, note: number, velocity?: GrooveNote['velocity']): GrooveNote =>
  velocity ? { beat, note, len: 0.25, velocity } : { beat, note, len: 0.25 };
const range = (from: number, to: number, step: number) => Array.from({ length: Math.round((to - from) / step) }, (_, i) => from + i * step);

export const DRUM_GROOVES: Groove[] = [
  {
    id: 'dr-four-floor',
    title: 'Four-on-the-floor : le kick house',
    drums: true, bpm: 100, bars: 2, pass: 0.8,
    notes: range(0, 8, 1).map((b) => n(b, kick)),
  },
  {
    id: 'dr-kick-clap',
    title: 'Kick et clap : le 2 et le 4',
    drums: true, bpm: 105, bars: 2, pass: 0.8,
    notes: [...range(0, 8, 1).map((b) => n(b, kick)), ...[1, 3, 5, 7].map((b) => n(b, clap))],
  },
  {
    id: 'dr-house-hats',
    title: 'House complète : le charley ouvert sur le « et »',
    drums: true, bpm: 118, bars: 2, pass: 0.78,
    notes: [
      ...range(0, 8, 1).map((b) => n(b, kick)),
      ...[1, 3, 5, 7].map((b) => n(b, clap)),
      ...range(0.5, 8, 1).map((b) => n(b, oh)),
    ],
  },
  {
    id: 'dr-backbeat',
    title: 'Backbeat pop/rock',
    drums: true, bpm: 90, bars: 2, pass: 0.78,
    notes: [
      ...range(0, 8, 0.5).map((b) => n(b, hat, b % 1 === 0 ? 'medium' : 'soft')),
      ...[0, 2, 2.5, 4, 6, 6.5].map((b) => n(b, kick)),
      ...[1, 3, 5, 7].map((b) => n(b, snare, 'hard')),
    ],
  },
  {
    id: 'dr-glitch-halftime',
    title: 'Glitch-hop en demi-temps',
    drums: true, bpm: 95, bars: 2, pass: 0.75,
    notes: [
      ...[0, 0.75, 2.5, 4, 4.75, 5.5, 6.75].map((b) => n(b, kick)),
      ...[2, 6].map((b) => n(b, snare, 'hard')),
      ...[1, 1.5, 3, 3.5, 5, 7, 7.5].map((b) => n(b, hat, 'soft')),
      n(7.75, clap),
    ],
  },
  {
    id: 'dr-epic-toms',
    title: 'Tambours épiques : la montée',
    drums: true, bpm: 80, bars: 2, pass: 0.72,
    notes: [
      n(0, kick, 'hard'), n(0, crash, 'hard'),
      n(1, lowTom), n(1.5, lowTom), n(2, highTom), n(3, lowTom), n(3.5, lowTom),
      n(4, lowTom), n(4.5, lowTom), n(5, lowTom), n(5.5, highTom),
      // Roulement en doubles croches, de doux à fort : la tension monte avant de reboucler sur le crash.
      ...range(6, 8, 0.25).map((b) => n(b, highTom, b < 6.5 ? 'soft' : b < 7 ? 'medium' : 'hard')),
    ],
  },
];
