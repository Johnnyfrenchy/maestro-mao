// Cartes « Jouer » (validées au Launchkey) et « Entendre » (validées à l'oreille), révisées avec FSRS
// et mélangées aux autres cartes dans la séance du jour.
import type { Flashcard } from './types';

const NOTES: [string, number][] = [['Do', 60], ['Ré', 62], ['Mi', 64], ['Fa', 65], ['Sol', 67], ['La', 69], ['Si', 71]];

const play = (id: string, front: string, back: string, notes: number[], mode: 'together' | 'sequence', anyOctave = true, flats = false): Flashcard =>
  ({ id, deck: 'jouer', front, back, task: { kind: 'play', notes, mode, anyOctave, flats } });
const hear = (id: string, front: string, ear: 'degree' | 'interval' | 'chord' | 'progression', level: number): Flashcard =>
  ({ id, deck: 'entendre', front, back: '', task: { kind: 'hear', ear, level } });

export const PRACTICE_CARDS: Flashcard[] = [
  // Noms des notes
  ...NOTES.map(([n, m]) => play(`pl-note-${m}`, `Joue un **${n}**, n'importe où sur le clavier.`, n, [m], 'together')),
  play('pl-black-cs', 'Joue un **Do#** (= Ré♭).', 'La noire à droite du Do', [61], 'together'),
  play('pl-black-bb', 'Joue un **Si♭** (= La#).', 'La noire à gauche du Si', [70], 'together', true, true),
  // Gammes
  play('pl-scale-c', 'Joue la gamme de **Do majeur**, en montant (8 notes).', 'Do Ré Mi Fa Sol La Si Do', [60, 62, 64, 65, 67, 69, 71, 72], 'sequence', false),
  play('pl-scale-am', 'Joue la gamme de **La mineur**, en montant depuis le La sous le Do central.', 'La Si Do Ré Mi Fa Sol La', [57, 59, 60, 62, 64, 65, 67, 69], 'sequence', false),
  // Accords de Do majeur
  play('pl-chord-c', "Joue l'accord de **Do majeur** (I).", 'Do Mi Sol', [60, 64, 67], 'together'),
  play('pl-chord-f', "Joue l'accord de **Fa majeur** (IV).", 'Fa La Do', [65, 69, 72], 'together'),
  play('pl-chord-g', "Joue l'accord de **Sol majeur** (V).", 'Sol Si Ré', [67, 71, 74], 'together'),
  play('pl-chord-am', "Joue l'accord de **La mineur** (vi).", 'La Do Mi', [57, 60, 64], 'together'),
  play('pl-chord-dm', "Joue l'accord de **Ré mineur** (ii).", 'Ré Fa La', [62, 65, 69], 'together'),
  play('pl-chord-em', "Joue l'accord de **Mi mineur** (iii).", 'Mi Sol Si', [64, 67, 71], 'together'),
  // Oreille
  hear('hr-degree-1', 'Écoute la cadence, puis la note : **quel degré** ?', 'degree', 1),
  hear('hr-degree-2', 'Écoute la cadence, puis la note : **quel degré** (1 à 5) ?', 'degree', 2),
  hear('hr-chord-1', 'Écoute cet accord : **majeur ou mineur** ?', 'chord', 1),
  hear('hr-interval-1', 'Écoute ces deux notes : **quel intervalle** ?', 'interval', 1),
  hear('hr-prog-1', 'Écoute ces quatre accords : **quelle grille** ?', 'progression', 1),
];

/** Leçon terminée → cartes « Jouer / Entendre » ajoutées aux révisions. */
export const PRACTICE_UNLOCKS: Record<string, string[]> = {
  'kb-1-02': NOTES.map(([, m]) => `pl-note-${m}`),
  'kb-1-02b': ['pl-black-cs', 'pl-black-bb'],
  'kb-1-04': ['pl-scale-c', 'hr-degree-1'],
  'kb-1-06': ['pl-scale-am'],
  'kb-1-07': ['pl-chord-c', 'pl-chord-f', 'pl-chord-g', 'pl-chord-am', 'hr-chord-1'],
  'kb-1-08': ['hr-prog-1'],
  'kb-2-01': ['hr-interval-1'],
  'kb-2-02': ['pl-chord-dm', 'pl-chord-em', 'hr-degree-2'],
};
