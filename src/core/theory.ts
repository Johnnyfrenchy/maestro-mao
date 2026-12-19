// Théorie musicale de base : notes, gammes, accords. Tout est en numéros MIDI (Do central = 60 = C3, comme dans Ableton Live).

export const NOTE_NAMES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
export const NOTE_NAMES_FR = ['Do', 'Do#', 'Ré', 'Ré#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si'] as const;

export type PitchClass = number; // 0..11

export function pitchClass(midi: number): PitchClass {
  return ((midi % 12) + 12) % 12;
}

export function isBlackKey(midi: number): boolean {
  return [1, 3, 6, 8, 10].includes(pitchClass(midi));
}

/** "C3", "F#2"… : convention d'Ableton Live (MIDI 60 = C3, Do central). */
export const NOTE_NAMES_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'] as const;
export const NOTE_NAMES_FR_FLAT = ['Do', 'Ré♭', 'Ré', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'] as const;
export function midiToName(midi: number, lang: 'en' | 'fr' = 'en', flats = false): string {
  const names = lang === 'fr' ? (flats ? NOTE_NAMES_FR_FLAT : NOTE_NAMES_FR) : (flats ? NOTE_NAMES_FLAT : NOTE_NAMES_SHARP);
  const octave = Math.floor(midi / 12) - 2;
  return `${names[pitchClass(midi)]}${octave}`;
}

/** Nom scientifique (C4 = 60) : réservé à Tone.js et au sampler audio, jamais affiché. */
export function midiToToneName(midi: number): string {
  return `${NOTE_NAMES_SHARP[pitchClass(midi)]}${Math.floor(midi / 12) - 1}`;
}

export function pcName(pc: PitchClass, lang: 'en' | 'fr' = 'fr'): string {
  return (lang === 'fr' ? NOTE_NAMES_FR : NOTE_NAMES_SHARP)[pitchClass(pc)];
}

/** Alias conservé : Maestro suit désormais la convention de Live partout. */
export function midiToAbletonName(midi: number): string {
  return midiToName(midi);
}

export interface ScaleDef { id: string; name: string; intervals: number[]; mood: string }

export const SCALES: ScaleDef[] = [
  { id: 'major', name: 'Majeure', intervals: [0, 2, 4, 5, 7, 9, 11], mood: 'lumineuse, héroïque' },
  { id: 'minor', name: 'Mineure naturelle', intervals: [0, 2, 3, 5, 7, 8, 10], mood: 'sombre, épique' },
  { id: 'harmonic-minor', name: 'Mineure harmonique', intervals: [0, 2, 3, 5, 7, 8, 11], mood: 'dramatique, orientale' },
  { id: 'dorian', name: 'Dorien', intervals: [0, 2, 3, 5, 7, 9, 10], mood: 'groovy, funk, mélancolie chaude' },
  { id: 'mixolydian', name: 'Mixolydien', intervals: [0, 2, 4, 5, 7, 9, 10], mood: 'rock, blues, festif' },
  { id: 'phrygian', name: 'Phrygien', intervals: [0, 1, 3, 5, 7, 8, 10], mood: 'menaçant, guerrier' },
  { id: 'lydian', name: 'Lydien', intervals: [0, 2, 4, 6, 7, 9, 11], mood: 'merveilleux, magique (musique de film)' },
  { id: 'pentatonic-major', name: 'Pentatonique majeure', intervals: [0, 2, 4, 7, 9], mood: 'simple, folk' },
  { id: 'pentatonic-minor', name: 'Pentatonique mineure', intervals: [0, 3, 5, 7, 10], mood: 'blues, rock, impro' },
  { id: 'blues', name: 'Blues', intervals: [0, 3, 5, 6, 7, 10], mood: 'blues, groove décalé' },
];

export interface ChordDef { id: string; name: string; symbol: string; intervals: number[] }

export const CHORDS: ChordDef[] = [
  { id: 'maj', name: 'Majeur', symbol: '', intervals: [0, 4, 7] },
  { id: 'min', name: 'Mineur', symbol: 'm', intervals: [0, 3, 7] },
  { id: 'dim', name: 'Diminué', symbol: 'dim', intervals: [0, 3, 6] },
  { id: 'aug', name: 'Augmenté', symbol: 'aug', intervals: [0, 4, 8] },
  { id: 'sus2', name: 'Sus2', symbol: 'sus2', intervals: [0, 2, 7] },
  { id: 'sus4', name: 'Sus4', symbol: 'sus4', intervals: [0, 5, 7] },
  { id: 'maj7', name: 'Majeur 7', symbol: 'maj7', intervals: [0, 4, 7, 11] },
  { id: 'min7', name: 'Mineur 7', symbol: 'm7', intervals: [0, 3, 7, 10] },
  { id: 'dom7', name: 'Septième de dominante', symbol: '7', intervals: [0, 4, 7, 10] },
  { id: 'm7b5', name: 'Demi-diminué', symbol: 'm7b5', intervals: [0, 3, 6, 10] },
  { id: 'power', name: 'Quinte (power chord)', symbol: '5', intervals: [0, 7] },
];

export function scaleById(id: string): ScaleDef {
  const s = SCALES.find((x) => x.id === id);
  if (!s) throw new Error(`Gamme inconnue : ${id}`);
  return s;
}

export function chordById(id: string): ChordDef {
  const c = CHORDS.find((x) => x.id === id);
  if (!c) throw new Error(`Accord inconnu : ${id}`);
  return c;
}

/** Notes MIDI d'une gamme sur une octave (tonique comprise, + octave en option). */
export function scaleNotes(rootMidi: number, scaleId: string, withOctave = true): number[] {
  const notes = scaleById(scaleId).intervals.map((i) => rootMidi + i);
  return withOctave ? [...notes, rootMidi + 12] : notes;
}

export function chordNotes(rootMidi: number, chordId: string, inversion = 0): number[] {
  const notes = chordById(chordId).intervals.map((i) => rootMidi + i);
  for (let k = 0; k < inversion; k++) notes.push(notes.shift()! + 12);
  return notes;
}

export function chordSymbol(rootPc: PitchClass, chordId: string, lang: 'en' | 'fr' = 'en'): string {
  return `${pcName(rootPc, lang)}${chordById(chordId).symbol}`;
}

/** Accord diatonique sur le degré (0..6) d'une gamme heptatonique, en tierces superposées. */
export function diatonicTriad(rootMidi: number, scaleId: string, degree: number, seventh = false): number[] {
  const iv = scaleById(scaleId).intervals;
  if (iv.length !== 7) throw new Error('Accords diatoniques : gamme à 7 notes requise');
  const steps = seventh ? [0, 2, 4, 6] : [0, 2, 4];
  return steps.map((s) => {
    const idx = degree + s;
    return rootMidi + iv[idx % 7] + 12 * Math.floor(idx / 7);
  });
}

/** Reconnaît un accord à partir de notes jouées (ignore l'octave et les doublures). */
export function identifyChord(midis: number[]): { rootPc: PitchClass; chord: ChordDef } | null {
  const pcs = [...new Set(midis.map(pitchClass))];
  if (pcs.length < 2) return null;
  for (const root of pcs) {
    const set = new Set(pcs.map((p) => pitchClass(p - root)));
    for (const chord of CHORDS) {
      if (chord.intervals.length === set.size && chord.intervals.every((i) => set.has(i))) {
        return { rootPc: root, chord };
      }
    }
  }
  return null;
}

/** Les notes jouées correspondent-elles exactement (classes de hauteur) aux notes attendues ? */
export function samePitchClasses(played: number[], expected: number[]): boolean {
  const a = new Set(played.map(pitchClass));
  const b = new Set(expected.map(pitchClass));
  return a.size === b.size && [...a].every((x) => b.has(x));
}

export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
