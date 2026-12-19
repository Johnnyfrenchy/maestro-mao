import type { Groove, GrooveNote } from '../types';

const C = 60, D = 62, E = 64, F = 65, G = 67;
const n = (beat: number, note: number, len = 0.5, velocity?: GrooveNote['velocity']): GrooveNote =>
  velocity ? { beat, note, len, velocity } : { beat, note, len };

/** Exercices rythmiques pour débutant total, main droite autour du Do central (C3 = 60). 2 mesures de 4 temps chacun. */
export const GROOVES: Groove[] = [
  {
    id: 'gv-quarters-c',
    title: 'Le battement : des noires sur Do',
    bpm: 70,
    bars: 2,
    pass: 0.8,
    notes: [0, 1, 2, 3, 4, 5, 6, 7].map((b) => n(b, C, 0.8)),
  },
  {
    id: 'gv-five-notes',
    title: 'Do Ré Mi Fa Sol, aller-retour',
    bpm: 70,
    bars: 2,
    pass: 0.8,
    notes: [C, D, E, F, G, F, E, D].map((p, i) => n(i, p, 0.8)),
  },
  {
    id: 'gv-eighths-c',
    title: 'Les croches sur Do : rythme pur',
    bpm: 70,
    bars: 2,
    pass: 0.8,
    notes: Array.from({ length: 16 }, (_, i) => n(i * 0.5, C, 0.4)),
  },
  {
    id: 'gv-eighths',
    title: 'Les croches : deux fois plus vite',
    bpm: 80,
    bars: 2,
    pass: 0.8,
    notes: [C, C, D, D, E, E, D, D, C, C, E, E, G, G, E, C].map((p, i) => n(i * 0.5, p, 0.4)),
  },
  {
    id: 'gv-house-stab',
    title: 'Stab house syncopé',
    bpm: 120,
    bars: 2,
    pass: 0.75,
    notes: [
      // Mesure 1 : « 1 . . et . 3 . et » façon stab d'accord
      n(0, C, 0.5), n(1.5, C, 0.5), n(2.5, C, 0.5), n(3.5, C, 0.5),
      // Mesure 2 : même idée, avec un petit changement de hauteur à la fin
      n(4, C, 0.5), n(5.5, C, 0.5), n(6.5, C, 0.5), n(7.5, E, 0.5),
    ],
  },
  {
    id: 'gv-dyn-loud-soft',
    title: 'Fort, doux : le jeu des nuances',
    bpm: 70,
    bars: 2,
    pass: 0.75,
    notes: [0, 1, 2, 3, 4, 5, 6, 7].map((b) => n(b, C, 0.8, b % 2 === 0 ? 'hard' : 'soft')),
  },
  {
    id: 'gv-dyn-accents',
    title: 'Croches accentuées : le groove qui respire',
    bpm: 80,
    bars: 2,
    pass: 0.75,
    // Accent (fort) sur les temps 1 et 3, les autres croches doucement, comme un charley.
    notes: Array.from({ length: 16 }, (_, i) => n(i * 0.5, C, 0.4, i % 4 === 0 ? 'hard' : 'soft')),
  },
  {
    id: 'gv-dyn-crescendo',
    title: 'Crescendo : de doux à fort',
    bpm: 75,
    bars: 2,
    pass: 0.75,
    notes: [C, D, E, F, G, F, E, D].map((p, i) => n(i, p, 0.8, i < 3 ? 'soft' : i < 6 ? 'medium' : 'hard')),
  },
];
