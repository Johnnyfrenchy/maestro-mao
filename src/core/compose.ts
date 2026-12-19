// Assistant de composition : styles, progressions en chiffres romains, voicings, basse, mélodie, export MIDI.
// Logique pure : le hasard vient d'une graine injectable (mulberry32), donc tout est reproductible et testable.
//
// Convention des chiffres romains (celle des livres de pop/rock) : un chiffre nu est un degré de la gamme
// MAJEURE de la tonique, ♭/♯ le décale d'un demi-ton. La casse donne la qualité (I majeur, i mineur).
// Ex. en Do : i = Do mineur, ♭VI = La♭, ♭VII = Si♭, IV7 = Fa7. Chaque style a ses grilles PAR MODE,
// et un test vérifie que toutes les notes appartiennent au mode (sauf emprunts déclarés).
import { scaleById } from './theory';

export type ModeId = 'major' | 'minor' | 'dorian' | 'mixolydian' | 'lydian' | 'phrygian';
export type TrackId = 'chords' | 'bass' | 'melody';
export type Fn = 'T' | 'S' | 'D';

export interface NoteEvent { track: TrackId; note: number; beat: number; len: number; velocity: number }

export const MODES: { id: ModeId; name: string }[] = [
  { id: 'major', name: 'Majeur' },
  { id: 'minor', name: 'Mineur' },
  { id: 'dorian', name: 'Dorien' },
  { id: 'mixolydian', name: 'Mixolydien' },
  { id: 'lydian', name: 'Lydien' },
  { id: 'phrygian', name: 'Phrygien' },
];

// ---------- Orthographe des notes (dièses ou bémols selon la tonalité) ----------
const SHARP_EN = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const FLAT_EN = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
const SHARP_FR = ['Do', 'Do♯', 'Ré', 'Ré♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
const FLAT_FR = ['Do', 'Ré♭', 'Ré', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
export const TONIC_NAMES = ['Do', 'Ré♭', 'Ré', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
const MODE_OFFSET: Record<ModeId, number> = { major: 0, dorian: 2, phrygian: 4, lydian: 5, mixolydian: 7, minor: 9 };

/** La tonalité s'écrit-elle en bémols ? (d'après la gamme majeure relative ; Do est noté en bémols pour les emprunts ♭VI, ♭VII). */
export function usesFlats(tonic: number, mode: ModeId): boolean {
  const rel = (((tonic - MODE_OFFSET[mode]) % 12) + 12) % 12;
  return [0, 5, 10, 3, 8, 1, 6].includes(rel);
}
export function spellPc(pc: number, tonic: number, mode: ModeId, lang: 'en' | 'fr' = 'en'): string {
  const flats = usesFlats(tonic, mode);
  const t = lang === 'fr' ? (flats ? FLAT_FR : SHARP_FR) : (flats ? FLAT_EN : SHARP_EN);
  return t[((pc % 12) + 12) % 12];
}

// ---------- Hasard ----------
export type Rng = () => number;
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = <T,>(r: Rng, arr: readonly T[]): T => arr[Math.floor(r() * arr.length)];

// ---------- Styles ----------
export interface Hit { beat: number; len: number; vel?: number }
export interface BassHit { beat: number; len: number; kind: 'root' | 'oct' | 'fifth' | 'third' | 'approach'; vel?: number }
export interface MelodyCfg { cells: Hit[][]; restProb: number; leapProb: number; repeatCell: boolean }
export interface Style {
  id: string; name: string; description: string; color: string;
  bpm: [number, number]; modes: ModeId[]; defaultMode: ModeId;
  /** Grilles de 4 accords, par mode. */
  templates: Partial<Record<ModeId, string[][]>>;
  /** Accords volontairement hors du mode (emprunts), autorisés par les tests. */
  borrowed?: string[];
  chordArp: boolean; chordHits: Hit[];
  bassHits: BassHit[];
  melody: MelodyCfg;
}

const eighths = (len: number, vel = 80): Hit[] => Array.from({ length: 8 }, (_, i) => ({ beat: i * 0.5, len, vel: i % 2 ? vel - 12 : vel }));
const sixteenths: Hit[] = Array.from({ length: 16 }, (_, i) => ({ beat: i * 0.25, len: 0.24, vel: i % 4 === 0 ? 84 : 66 }));
const quarters = (kind: (b: number) => BassHit['kind'], len = 0.9): BassHit[] => [0, 1, 2, 3].map((b) => ({ beat: b, len, kind: kind(b), vel: b === 0 ? 98 : 84 }));
const longNotes: Hit[][] = [[{ beat: 0, len: 2 }, { beat: 2, len: 2 }], [{ beat: 0, len: 3 }, { beat: 3, len: 1 }], [{ beat: 0, len: 1.5 }, { beat: 1.5, len: 0.5 }, { beat: 2, len: 2 }]];
const songCells: Hit[][] = [[{ beat: 0, len: 1 }, { beat: 1, len: 0.5 }, { beat: 1.5, len: 0.5 }, { beat: 2, len: 2 }], [{ beat: 0.5, len: 0.5 }, { beat: 1, len: 1 }, { beat: 2, len: 1 }, { beat: 3, len: 1 }]];

const S = (s: Omit<Style, 'modes'>): Style => ({ ...s, modes: Object.keys(s.templates) as ModeId[] });

export const STYLES: Style[] = [
  S({
    id: 'epic', name: 'Épique / trailer', color: '#d6455d',
    description: 'Accords tenus, basse en ostinato de croches, mélodie lente aux notes longues : le souffle des trailers.',
    bpm: [80, 100], defaultMode: 'minor',
    templates: {
      minor: [['i', '♭VI', '♭III', '♭VII'], ['i', '♭VI', '♭VII', 'v'], ['i', 'iv', '♭VI', '♭VII'], ['i', '♭VII', '♭VI', '♭VII'], ['♭VI', '♭VII', 'i', 'iv'], ['i', '♭VI', 'iv', 'V'],
        // Couleurs plus riches (Loïc n'aime pas les triades scolaires) : add9, maj7, sus2, IV dorien, médiante chromatique façon Zimmer.
        ['iadd9', '♭VImaj7', '♭IIIadd9', '♭VIIsus2'], ['i', '♭III', '♭VI', 'IV'], ['iadd9', '♭VI', 'i', 'III'], ['♭VImaj7', '♭VII', 'iadd9', 'iadd9']],
      phrygian: [['i', '♭II', '♭III', '♭II'], ['i', '♭II', '♭vii', 'i'], ['i', '♭VI', '♭II', 'i']],
    },
    borrowed: ['V', 'IV', 'III'],
    chordArp: false, chordHits: [{ beat: 0, len: 4, vel: 78 }],
    bassHits: Array.from({ length: 8 }, (_, i) => ({ beat: i * 0.5, len: 0.45, kind: 'root' as const, vel: i === 0 ? 100 : 78 })),
    melody: { cells: longNotes, restProb: 0, leapProb: 0.15, repeatCell: false },
  }),
  S({
    id: 'film', name: 'Film intime', color: '#8a6cd1',
    description: 'Piano doux en arpèges lents, basses qui descendent, accords suspendus : la scène émouvante du film.',
    bpm: [64, 80], defaultMode: 'major',
    templates: {
      major: [['I', 'V/VII', 'vi', 'IV'], ['Iadd9', 'iii', 'IV', 'iv'], ['IVadd9', 'I/III', 'ii7', 'Vsus4'], ['vi', 'IVmaj7', 'I', 'Vsus4']],
      lydian: [['Imaj7', 'II', 'Imaj7', 'vii'], ['I', 'II/I', 'vii7', 'V']],
      minor: [['iadd9', '♭VImaj7', '♭III', '♭VIIsus2'], ['i', 'i/♭VII', '♭VI', 'iv']],
    },
    borrowed: ['iv'],
    chordArp: true, chordHits: eighths(0.9, 64),
    bassHits: [{ beat: 0, len: 3.9, kind: 'root', vel: 80 }],
    melody: { cells: longNotes, restProb: 0.05, leapProb: 0.2, repeatCell: false },
  }),
  S({
    id: 'electro', name: 'Électro orchestrale', color: '#3b7de8',
    description: 'Arpèges de doubles croches, basse sur les temps et petits motifs mélodiques qui reviennent en boucle.',
    bpm: [118, 124], defaultMode: 'minor',
    templates: {
      minor: [['i', '♭VI', '♭III', '♭VII'], ['i', '♭VII', '♭VI', 'v'], ['iv', '♭VI', '♭VII', 'i'], ['iadd9', '♭VImaj7', '♭III', '♭VII']],
      dorian: [['i7', 'IV', '♭VII', 'i7'], ['i7', 'ii7', '♭IIImaj7', 'IV7'], ['i9', '♭VIImaj7', '♭IIImaj7', 'IV']],
    },
    chordArp: true, chordHits: sixteenths,
    bassHits: [0, 1, 2, 3].map((b) => ({ beat: b, len: 0.9, kind: 'root' as const, vel: b === 0 ? 100 : 86 })),
    melody: { cells: [[{ beat: 0, len: 0.5 }, { beat: 0.5, len: 0.5 }, { beat: 1, len: 1 }, { beat: 2, len: 0.5 }, { beat: 2.5, len: 0.5 }, { beat: 3, len: 1 }], [{ beat: 0, len: 0.75 }, { beat: 0.75, len: 0.75 }, { beat: 1.5, len: 0.5 }, { beat: 2, len: 2 }]], restProb: 0, leapProb: 0.2, repeatCell: true },
  }),
  S({
    id: 'synthwave', name: 'Synthwave', color: '#c13fd8',
    description: 'Années 80 au néon : accords tenus en croches, basse en octaves qui pulse, mélodie héroïque.',
    bpm: [84, 110], defaultMode: 'minor',
    templates: {
      minor: [['i', '♭VI', '♭III', '♭VII'], ['i', '♭VII', '♭VI', '♭VII'], ['iadd9', '♭VImaj7', '♭IIIadd9', '♭VII'], ['♭VI', '♭VII', 'i', 'v']],
      dorian: [['i', 'IV', '♭VII', '♭III'], ['i7', '♭VII', 'IV', 'IV']],
    },
    chordArp: false, chordHits: eighths(0.45, 72),
    bassHits: Array.from({ length: 8 }, (_, i) => ({ beat: i * 0.5, len: 0.4, kind: i % 2 ? 'oct' as const : 'root' as const, vel: i % 2 ? 76 : 96 })),
    melody: { cells: songCells, restProb: 0.05, leapProb: 0.25, repeatCell: false },
  }),
  S({
    id: 'house', name: 'House', color: '#f2661a',
    description: 'Stabs d’accords sur les contretemps, basse syncopée, mélodie rare : ça donne envie de bouger.',
    bpm: [120, 126], defaultMode: 'dorian',
    templates: {
      dorian: [['i9', 'IV9', 'i9', 'IV9'], ['i7', '♭IIImaj7', 'IV7', '♭VII'], ['i7', 'v7', '♭VIImaj7', 'IV7'], ['i9', '♭VIImaj7', 'IV9', 'v7']],
      minor: [['i7', '♭VImaj7', '♭IIImaj7', '♭VII'], ['i7', 'iv7', '♭VImaj7', 'v7'], ['i9', 'iv9', 'i9', '♭VII']],
    },
    chordArp: false, chordHits: [0.5, 1.5, 2.5, 3.5].map((b) => ({ beat: b, len: 0.3, vel: 88 })),
    bassHits: [{ beat: 0, len: 0.75, kind: 'root', vel: 100 }, { beat: 1.5, len: 0.5, kind: 'root' }, { beat: 2.75, len: 0.25, kind: 'oct' }, { beat: 3.5, len: 0.5, kind: 'fifth' }],
    melody: { cells: [[{ beat: 1.5, len: 0.5 }, { beat: 2.5, len: 1 }], [{ beat: 0.5, len: 0.5 }, { beat: 3, len: 1 }]], restProb: 0.45, leapProb: 0.25, repeatCell: false },
  }),
  S({
    id: 'glitch', name: 'Glitch-hop / électro-funk', color: '#1db57a',
    description: 'Coups d’accords courts et syncopés, basse funky avec octaves, petites phrases mélodiques.',
    bpm: [95, 110], defaultMode: 'dorian',
    templates: {
      dorian: [['i7', '♭III', 'IV7', '♭VII'], ['i9', 'ii7', '♭III', 'IV7'], ['i7', 'IV9', '♭VII', 'v7'], ['i7', 'v7', 'IV7', '♭VII']],
      mixolydian: [['I7', '♭VII', 'IV', 'I7'], ['I7', 'v7', '♭VII', 'IV'], ['I9', 'IV', '♭VIImaj7', 'IV']],
    },
    chordArp: false, chordHits: [{ beat: 0, len: 0.3, vel: 92 }, { beat: 0.75, len: 0.2 }, { beat: 1.5, len: 0.3, vel: 88 }, { beat: 2.5, len: 0.2 }, { beat: 3.25, len: 0.4, vel: 90 }],
    bassHits: [{ beat: 0, len: 0.5, kind: 'root', vel: 100 }, { beat: 0.75, len: 0.25, kind: 'oct' }, { beat: 1.5, len: 0.25, kind: 'root' }, { beat: 2, len: 0.5, kind: 'root' }, { beat: 2.75, len: 0.25, kind: 'oct' }, { beat: 3, len: 0.25, kind: 'fifth' }, { beat: 3.5, len: 0.25, kind: 'oct' }, { beat: 3.75, len: 0.25, kind: 'approach' }],
    melody: { cells: [[{ beat: 0.5, len: 0.25 }, { beat: 0.75, len: 0.25 }, { beat: 1.5, len: 0.5 }, { beat: 2.5, len: 0.25 }, { beat: 2.75, len: 0.25 }, { beat: 3, len: 0.75 }], [{ beat: 0, len: 0.5 }, { beat: 1, len: 0.25 }, { beat: 1.25, len: 0.25 }, { beat: 2, len: 1 }]], restProb: 0.15, leapProb: 0.25, repeatCell: false },
  }),
  S({
    id: 'lofi', name: 'Lo-fi hip-hop', color: '#a57c52',
    description: 'Accords de neuvième jazzy posés lentement, basse ronde, mélodie paresseuse : parfait pour réviser.',
    bpm: [70, 90], defaultMode: 'major',
    templates: {
      major: [['ii9', 'V9', 'Imaj9', 'vi9'], ['IVmaj7', 'iii7', 'ii7', 'Imaj7'], ['Imaj7', 'vi9', 'ii9', 'V7sus4'], ['IVmaj9', 'V6', 'iii7', 'vi9']],
      dorian: [['i9', 'IV9', '♭IIImaj7', 'ii7']],
      minor: [['i9', 'iv9', '♭VImaj7', 'v7'], ['♭VImaj7', 'v7', 'i9', 'i9']],
    },
    chordArp: false, chordHits: [{ beat: 0, len: 1.8, vel: 70 }, { beat: 2.5, len: 1.3, vel: 62 }],
    bassHits: [{ beat: 0, len: 1.4, kind: 'root', vel: 92 }, { beat: 1.75, len: 0.5, kind: 'fifth', vel: 74 }, { beat: 2.5, len: 1.3, kind: 'root', vel: 84 }],
    melody: { cells: [[{ beat: 0.5, len: 0.5 }, { beat: 1, len: 1 }, { beat: 2.75, len: 1 }], [{ beat: 0, len: 1.5 }, { beat: 2, len: 0.5 }, { beat: 2.5, len: 1.5 }]], restProb: 0.15, leapProb: 0.3, repeatCell: false },
  }),
  S({
    id: 'rnb', name: 'RnB / néo-soul', color: '#b5446e',
    description: 'Accords riches (maj9, m9) en nappes, basse chantante, mélodie souple et syncopée.',
    bpm: [68, 92], defaultMode: 'major',
    templates: {
      major: [['IVmaj9', 'iii7', 'ii9', 'Imaj9'], ['Imaj9', 'iii7', 'vi9', 'IVmaj9'], ['ii9', 'iii7', 'IVmaj7', 'V7sus4'], ['vi9', 'ii9', 'IVmaj7', 'Imaj7']],
      dorian: [['i9', 'IV9', 'i9', '♭VIImaj7'], ['ii7', '♭IIImaj7', 'IV9', 'i9']],
    },
    chordArp: false, chordHits: [{ beat: 0, len: 2.5, vel: 72 }, { beat: 2.75, len: 1.1, vel: 66 }],
    bassHits: [{ beat: 0, len: 1.4, kind: 'root', vel: 94 }, { beat: 1.5, len: 0.5, kind: 'oct', vel: 72 }, { beat: 2.75, len: 0.5, kind: 'fifth', vel: 80 }, { beat: 3.5, len: 0.5, kind: 'approach', vel: 76 }],
    melody: { cells: [[{ beat: 0.25, len: 0.5 }, { beat: 0.75, len: 0.75 }, { beat: 1.75, len: 1.25 }, { beat: 3.25, len: 0.5 }], [{ beat: 0, len: 0.75 }, { beat: 1, len: 0.5 }, { beat: 1.5, len: 1.5 }]], restProb: 0.1, leapProb: 0.3, repeatCell: false },
  }),
  S({
    id: 'jazz', name: 'Jazz fusion', color: '#d99a0b',
    description: 'Accords de septième en comping, basse marchante en noires, mélodie plus dense et sinueuse.',
    bpm: [90, 110], defaultMode: 'dorian',
    templates: {
      dorian: [['i9', 'IV9', 'i9', 'IV9'], ['i7', 'ii7', '♭IIImaj7', 'IV7'], ['i9', '♭VIImaj7', '♭IIImaj7', 'IV9']],
      major: [['ii7', 'V7', 'Imaj7', 'vi7'], ['Imaj7', 'vi7', 'ii7', 'V7'], ['iii7', 'vi7', 'ii9', 'V9'], ['Imaj9', 'IVmaj7', 'iii7', 'vi7']],
      lydian: [['Imaj7', 'II7', 'vii7', 'Imaj7'], ['Imaj9', 'II9', 'Vmaj7', 'vii7']],
    },
    chordArp: false, chordHits: [{ beat: 0, len: 1.5, vel: 80 }, { beat: 1.5, len: 0.5, vel: 70 }, { beat: 2.5, len: 1, vel: 76 }, { beat: 3.5, len: 0.4, vel: 66 }],
    bassHits: [{ beat: 0, len: 0.95, kind: 'root', vel: 96 }, { beat: 1, len: 0.95, kind: 'third' }, { beat: 2, len: 0.95, kind: 'fifth' }, { beat: 3, len: 0.95, kind: 'approach' }],
    melody: { cells: [[0, 0.5, 1, 1.5, 2, 2.5, 3].map((b) => ({ beat: b, len: 0.5 })), [{ beat: 0, len: 0.5 }, { beat: 0.5, len: 0.5 }, { beat: 1, len: 0.5 }, { beat: 1.5, len: 1 }, { beat: 2.5, len: 0.5 }, { beat: 3, len: 0.5 }, { beat: 3.5, len: 0.5 }]], restProb: 0.08, leapProb: 0.3, repeatCell: false },
  }),
  S({
    id: 'indie', name: 'Indie psyché (dreamy)', color: '#e0559a',
    description: 'Façon Tame Impala : accords enrichis (maj7, add9, sus), pédale de basse, arpège de synthé qui tourne, couleurs modales.',
    bpm: [100, 116], defaultMode: 'dorian',
    templates: {
      dorian: [['i9', 'IV9', 'i9', '♭VIImaj7'], ['i7', 'IVadd9/I', '♭IIImaj7', 'IV'], ['i9', '♭IIImaj7', 'IV6', 'v7']],
      mixolydian: [['Iadd9', '♭VIIadd9', 'IVmaj7', 'Iadd9'], ['I', 'v7', '♭VIImaj7', 'IV6'], ['Iadd9', '♭VII/I', 'IV/I', 'Iadd9']],
      major: [['Imaj7', 'iii7', 'IVmaj7', 'iv6'], ['Iadd9', 'IVmaj7/I', 'vi7', 'IVmaj7'], ['Imaj7', 'vi9', 'IVmaj9', '♭VIImaj7']],
      lydian: [['Imaj9', 'IIadd9', 'vii7', 'Vmaj7'], ['Imaj7', 'II/I', 'Imaj7', 'II/I']],
    },
    borrowed: ['iv6', '♭VIImaj7'],
    chordArp: true, chordHits: sixteenths.map((h) => ({ ...h, len: 0.22, vel: (h.vel ?? 70) - 6 })),
    bassHits: [{ beat: 0, len: 1.4, kind: 'root', vel: 96 }, { beat: 1.5, len: 0.5, kind: 'root', vel: 78 }, { beat: 2, len: 1, kind: 'oct', vel: 82 }, { beat: 3, len: 0.9, kind: 'fifth', vel: 80 }],
    melody: { cells: songCells, restProb: 0.08, leapProb: 0.2, repeatCell: true },
  }),
  S({
    id: 'pop', name: 'Pop', color: '#ef7d57',
    description: 'Les grilles qui font les tubes, avec quelques couleurs (add9, sus4) : accords en croches, basse en noires, mélodie qui se chante.',
    bpm: [96, 124], defaultMode: 'major',
    templates: {
      major: [['I', 'V', 'vi', 'IV'], ['vi', 'IV', 'I', 'V'], ['I', 'vi', 'IV', 'V'], ['IVadd9', 'I', 'V', 'vi'], ['Iadd9', 'Vsus4', 'vi7', 'IVmaj7'], ['I', 'V', '♭VI', '♭VII']],
      mixolydian: [['I', '♭VII', 'IV', 'I']],
    },
    borrowed: ['♭VI', '♭VII'],
    chordArp: false, chordHits: eighths(0.42, 76),
    bassHits: quarters((b) => (b === 3 ? 'fifth' : 'root')),
    melody: { cells: songCells, restProb: 0.05, leapProb: 0.2, repeatCell: false },
  }),
  S({
    id: 'rock', name: 'Rock', color: '#5a6270',
    description: 'Power chords et accords francs en croches, basse qui martèle la fondamentale, riff de mélodie.',
    bpm: [110, 140], defaultMode: 'mixolydian',
    templates: {
      mixolydian: [['I5', '♭VII5', 'IV5', 'I5'], ['I', 'IV', '♭VII', 'IV'], ['I', '♭VII', 'IV', 'IV'], ['I', 'v', '♭VII', 'IV']],
      major: [['I', 'IV', 'V', 'IV'], ['I5', 'V5', 'vi', 'IV5'], ['IV', 'I', 'V', 'V']],
      minor: [['i5', '♭VII5', '♭VI5', '♭VII5'], ['i', '♭VI', '♭III', '♭VII'], ['i5', 'iv5', '♭VII5', 'i5']],
    },
    chordArp: false, chordHits: eighths(0.4, 90),
    bassHits: Array.from({ length: 8 }, (_, i) => ({ beat: i * 0.5, len: 0.42, kind: 'root' as const, vel: i % 2 ? 80 : 98 })),
    melody: { cells: [[{ beat: 0, len: 0.5 }, { beat: 0.5, len: 0.5 }, { beat: 1, len: 1 }, { beat: 2.5, len: 0.5 }, { beat: 3, len: 1 }], [{ beat: 0, len: 1.5 }, { beat: 1.5, len: 0.5 }, { beat: 2, len: 2 }]], restProb: 0.05, leapProb: 0.25, repeatCell: true },
  }),
  S({
    id: 'blues', name: 'Blues', color: '#2f6fb0',
    description: 'Accords de septième sur la grille du blues (I7, IV7, V7), basse en marche, phrases qui répondent.',
    bpm: [70, 100], defaultMode: 'mixolydian',
    templates: {
      mixolydian: [['I7', 'IV7', 'I7', 'I7'], ['IV7', '♯iv°7', 'I7', 'I7'], ['V7', 'IV7', 'I7', 'V7'], ['I7', 'IV7', 'I7', 'V7']],
    },
    borrowed: ['IV7', 'V7', '♯iv°7'],
    chordArp: false, chordHits: [0, 1, 2, 3].map((b) => ({ beat: b + (b % 2 ? 0.33 : 0), len: 0.5, vel: b % 2 ? 66 : 80 })),
    bassHits: [{ beat: 0, len: 0.95, kind: 'root', vel: 96 }, { beat: 1, len: 0.95, kind: 'third' }, { beat: 2, len: 0.95, kind: 'fifth' }, { beat: 3, len: 0.95, kind: 'approach' }],
    melody: { cells: [[{ beat: 0, len: 0.66 }, { beat: 0.66, len: 0.34 }, { beat: 1, len: 1.5 }], [{ beat: 2, len: 0.66 }, { beat: 2.66, len: 0.34 }, { beat: 3, len: 1 }]], restProb: 0.1, leapProb: 0.25, repeatCell: true },
  }),
];

export function styleById(id: string): Style {
  const s = STYLES.find((x) => x.id === id);
  if (!s) throw new Error(`Style inconnu : ${id}`);
  return s;
}

// ---------- Chiffres romains ----------
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const NUMERALS = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii'];
const ROMAN_RE = /^([♭b♯#]?)(VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)(°7|°|ø7|ø)?(maj9|maj7|add9|7sus4|sus4|sus2|9|7|6|5)?$/;
const BASS_RE = /^([♭b♯#]?)(VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)$/;

export type Quality = 'maj' | 'min' | 'dim' | 'dim7' | 'm7b5' | 'dom7' | 'min7' | 'maj7' | 'sus2' | 'sus4'
  | 'add9' | 'madd9' | 'maj9' | 'm9' | 'dom9' | 'six' | 'm6' | '7sus4' | 'power';
const Q_INTERVALS: Record<Quality, number[]> = {
  maj: [0, 4, 7], min: [0, 3, 7], dim: [0, 3, 6], dim7: [0, 3, 6, 9], m7b5: [0, 3, 6, 10],
  dom7: [0, 4, 7, 10], min7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], sus2: [0, 2, 7], sus4: [0, 5, 7],
  add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14], maj9: [0, 4, 7, 11, 14], m9: [0, 3, 7, 10, 14], dom9: [0, 4, 7, 10, 14],
  six: [0, 4, 7, 9], m6: [0, 3, 7, 9], '7sus4': [0, 5, 7, 10], power: [0, 7, 12],
};
const Q_SYMBOL: Record<Quality, string> = {
  maj: '', min: 'm', dim: '°', dim7: '°7', m7b5: 'ø', dom7: '7', min7: 'm7', maj7: 'maj7', sus2: 'sus2', sus4: 'sus4',
  add9: 'add9', madd9: 'm(add9)', maj9: 'maj9', m9: 'm9', dom9: '9', six: '6', m6: 'm6', '7sus4': '7sus4', power: '5',
};

export interface ParsedRoman { acc: number; degree: number; upper: boolean; quality: Quality; bassRel: number | null }

const accOf = (s: string) => (s === '♭' || s === 'b' ? -1 : s ? 1 : 0);

export function parseRoman(roman: string): ParsedRoman {
  const [main, bassS] = roman.trim().split('/');
  const m = ROMAN_RE.exec(main);
  if (!m) throw new Error(`Chiffre romain illisible : ${roman}`);
  const [, accS, num, dimS, ext] = m;
  const upper = num === num.toUpperCase();
  const degree = NUMERALS.indexOf(num.toLowerCase());
  const acc = accOf(accS);
  let quality: Quality;
  if (dimS?.startsWith('°')) quality = dimS === '°7' || ext === '7' ? 'dim7' : 'dim';
  else if (dimS?.startsWith('ø')) quality = 'm7b5';
  else if (ext === 'sus4' || ext === 'sus2' || ext === '7sus4') quality = ext;
  else if (ext === 'maj7' || ext === 'maj9') quality = ext;
  else if (ext === 'add9') quality = upper ? 'add9' : 'madd9';
  else if (ext === '9') quality = upper ? 'dom9' : 'm9';
  else if (ext === '7') quality = upper ? 'dom7' : 'min7';
  else if (ext === '6') quality = upper ? 'six' : 'm6';
  else if (ext === '5') quality = 'power';
  else quality = upper ? 'maj' : 'min';
  let bassRel: number | null = null;
  if (bassS !== undefined) {
    const b = BASS_RE.exec(bassS);
    if (!b) throw new Error(`Basse illisible : ${roman}`);
    bassRel = MAJOR[NUMERALS.indexOf(b[2].toLowerCase())] + accOf(b[1]);
  }
  return { acc, degree, upper, quality, bassRel };
}

function heptaIntervals(mode: ModeId): number[] {
  return scaleById(mode).intervals;
}

export interface ChordInfo {
  roman: string; name: string; symbol: string; rootPc: number; quality: Quality;
  intervals: number[]; pcs: number[]; notes: number[]; bass: number; fn: Fn;
}

function functionOf(p: ParsedRoman): Fn {
  if (p.acc < 0 && (p.degree === 5 || p.degree === 1)) return 'S';
  if (p.acc < 0 && p.degree === 6) return 'S';
  if (p.acc < 0 && p.degree === 2) return 'T';
  if (p.degree === 0 || p.degree === 2 || p.degree === 5) return 'T';
  if (p.degree === 1 || p.degree === 3) return 'S';
  return 'D';
}

const mod12 = (n: number) => ((n % 12) + 12) % 12;

/** Chiffre romain → accord (sans voicing). Chiffre nu = degré de la gamme majeure de la tonique ; ♭/♯ le décale. */
export function resolveChord(roman: string, tonic: number, mode: ModeId): Omit<ChordInfo, 'notes' | 'bass'> & { bassPc: number } {
  const p = parseRoman(roman);
  const rootPc = mod12(tonic + MAJOR[p.degree] + p.acc);
  const intervals = Q_INTERVALS[p.quality];
  const symbol = Q_SYMBOL[p.quality];
  const bassPc = p.bassRel === null ? rootPc : mod12(tonic + p.bassRel);
  const name = spellPc(rootPc, tonic, mode) + symbol + (bassPc !== rootPc ? `/${spellPc(bassPc, tonic, mode)}` : '');
  return {
    roman, rootPc, quality: p.quality, intervals, symbol, name, bassPc,
    pcs: [...new Set(intervals.map((i) => (rootPc + i) % 12))], fn: functionOf(p),
  };
}

/** Les notes de l'accord sont-elles toutes dans le mode ? */
export function inMode(roman: string, tonic: number, mode: ModeId): boolean {
  const scale = new Set(heptaIntervals(mode).map((i) => (tonic + i) % 12));
  const c = resolveChord(roman, tonic, mode);
  return c.pcs.every((p) => scale.has(p)) && scale.has(c.bassPc);
}

/** Toutes les dispositions serrées (renversements, décalages d'octave) d'un accord dans C3..A5. */
function voicingCandidates(rootPc: number, intervals: number[]): number[][] {
  const out: number[][] = [];
  const top = intervals.length >= 5 ? 81 : 79;
  for (let inv = 0; inv < intervals.length; inv++) {
    const rot = [...intervals.slice(inv), ...intervals.slice(0, inv).map((i) => i + 12)];
    const base = rot.map((i) => rootPc + i);
    for (let low = 48; low <= top; low++) {
      if (low % 12 !== base[0] % 12) continue;
      const notes = base.map((n) => n - base[0] + low);
      if (notes[notes.length - 1] <= top) out.push(notes);
    }
  }
  return out;
}

const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
function motion(prev: number[], cur: number[]): number {
  const a = mean(cur.map((n) => Math.min(...prev.map((p) => Math.abs(p - n)))));
  const b = mean(prev.map((p) => Math.min(...cur.map((n) => Math.abs(p - n)))));
  return (a + b) / 2;
}

/** Choisit pour chaque accord le renversement le plus proche du précédent (premier accord autour de C4). */
export function voiceChords(romans: string[], tonic: number, mode: ModeId): ChordInfo[] {
  const out: ChordInfo[] = [];
  let prev: number[] | null = null;
  for (const roman of romans) {
    const { bassPc, ...c } = resolveChord(roman, tonic, mode);
    const cands = voicingCandidates(c.rootPc, c.intervals);
    let best = cands[0], bestScore = Infinity;
    for (const v of cands) {
      const centre = Math.abs(mean(v) - 64);
      const score = prev ? motion(prev, v) + 0.05 * centre : centre;
      if (score < bestScore) { bestScore = score; best = v; }
    }
    prev = best;
    out.push({ ...c, notes: best, bass: 36 + bassPc });
  }
  return out;
}

export interface Progression { tonic: number; mode: ModeId; romans: string[]; chords: ChordInfo[] }

export function makeProgression(romans: string[], tonic: number, mode: ModeId): Progression {
  return { tonic, mode, romans, chords: voiceChords(romans, tonic, mode) };
}

/** Grilles disponibles pour un style dans un mode (repli sur le mode par défaut). */
export function templatesFor(style: Style, mode: ModeId): string[][] {
  return style.templates[mode] ?? style.templates[style.defaultMode]!;
}

/** Une carte d'accord par mesure. En 8 mesures, la 2e moitié prend une autre grille du même mode. */
export function generateProgression(style: Style, tonic: number, mode: ModeId, bars: 4 | 8, seed: number, keep?: (string | null)[]): Progression {
  const r = mulberry32(seed);
  const tpls = templatesFor(style, mode);
  const first = pick(r, tpls);
  let romans = [...first];
  if (bars === 8) {
    const others = tpls.filter((t) => t !== first);
    romans = [...first, ...(others.length && r() < 0.6 ? pick(r, others) : first)];
  }
  if (keep) romans = romans.map((x, i) => keep[i] ?? x);
  return makeProgression(romans, tonic, mode);
}

// ---------- Substitutions ----------
export interface Substitution { roman: string; why: string }

/** Propositions de remplacement pour un accord, dans la convention « degrés de la gamme majeure ». */
export function substitutions(roman: string, ctx: { tonic: number; mode: ModeId }): Substitution[] {
  const p = parseRoman(roman.split('/')[0]);
  const minorish = ctx.mode === 'minor' || ctx.mode === 'dorian' || ctx.mode === 'phrygian';
  const seventhLike = !['maj', 'min', 'dim', 'power', 'sus2', 'sus4'].includes(p.quality);
  const cands: Substitution[] = [];
  const add = (r: string, why: string) => cands.push({ roman: r, why });
  const num = NUMERALS[p.degree];
  const acc = p.acc < 0 ? '♭' : p.acc > 0 ? '♯' : '';
  const bare = acc + (p.upper ? num.toUpperCase() : num);
  const key = `${acc}${p.degree}`;

  switch (key) {
    case '0':
      if (p.upper) { add('vi', 'Relatif mineur : même fonction tonique, plus tendre.'); add('iii', 'Autre couleur tonique, plus suspendue et rêveuse.'); }
      else { add('♭III', 'Relatif majeur : plus lumineux, même tonalité.'); add('♭VI', 'Partage deux notes avec le i et ouvre l’harmonie.'); }
      break;
    case '3':
      if (p.upper) { add('ii', 'Même fonction sous-dominante, plus doux et jazzy.'); add('iv', 'Emprunt au mineur : la touche mélancolique qui fait fondre.'); }
      else { add('IV', 'Le IV majeur du dorien : plus ouvert, très groovy.'); add('♭VI', 'Partage deux notes avec iv et monte d’un cran en émotion.'); add('♭II', 'Accord napolitain : dramatique, parfait pour l’épique.'); }
      break;
    case '4':
      add('vii°', 'Même fonction dominante, tension plus instable qui tire vers la tonique.');
      if (!p.upper) add('V', 'V majeur (mineur harmonique) : une vraie résolution vers i.');
      else { add('♭II7', 'Substitution tritonique : même tension, basse qui descend d’un demi-ton.'); add('v', 'Dominante mineure : plus douce, plus modale.'); }
      break;
    case '5':
      if (!p.upper) { add('I', 'Relatif majeur : même couleur, version éclaircie.'); add('IV', 'Fonction sous-dominante : la boucle respire.'); }
      else { add('♭VI', 'Emprunt modal : couleur « film » épique.'); add('iv', 'Plus sombre, tout en gardant la descente.'); }
      break;
    case '1':
      add('IV', 'Même fonction sous-dominante, plus franc.');
      if (!p.upper) add('♭II', 'Napolitain : couleur sombre et dramatique.');
      break;
    case '♭5':
      add('iv', 'Même fonction sous-dominante, plus intime.');
      add('IV', 'Version majeure, sans l’emprunt.');
      if (!minorish) add('vi', 'Le relatif mineur, plus attendu.');
      break;
    case '♭6':
      add('IV', 'Même fonction sous-dominante, plus stable.');
      add('v', 'Dominante mineure : tension plus douce.');
      add('♭VI', 'Glisse d’un ton vers le bas : effet épique.');
      break;
    case '♭2':
      add('i', 'Retour à la tonique mineure.');
      add('♭VI', 'Toujours sombre, mais plus apaisé.');
      add('♭VII', 'Couleur rock/pop qui ouvre la porte.');
      break;
  }
  if (!minorish && key === '3' && p.upper) add('♭VII', 'Emprunt mixolydien : un côté rock/pop qui ouvre la porte.');

  if (!seventhLike && p.quality !== 'dim') add(`${bare}7`, p.upper ? 'Ajoute la septième de dominante : plus de tension, envie d’avancer.' : 'Ajoute la septième : couleur plus chaude et plus riche.');
  if (!seventhLike && p.upper && p.quality !== 'dim') add(`${bare}maj7`, 'Septième majeure : velouté, planant, très cinéma.');
  if (!seventhLike && p.quality !== 'dim') add(`${bare}add9`, 'Ajoute la neuvième : plus d’air et de lumière, très pop moderne.');
  if (seventhLike && p.quality !== 'dim7') add(bare, 'Version simple : retour à un accord plus franc.');
  if (p.quality === 'maj' || p.quality === 'min' || p.quality === 'dom7' || p.quality === 'min7') {
    add(`${acc}${num.toUpperCase()}sus4`, 'Suspendu : la tierce disparaît, l’accord attend une résolution.');
  }
  const seen = new Set([roman]);
  const out: Substitution[] = [];
  for (const c of cands) {
    if (seen.has(c.roman)) continue;
    try { parseRoman(c.roman); } catch { continue; }
    seen.add(c.roman);
    out.push(c);
  }
  return out.slice(0, 5);
}

// ---------- Mélodie ----------
const RANGE: [number, number] = [60, 84];

export function generateMelody(prog: Progression, style: Style, seed: number): NoteEvent[] {
  const r = mulberry32(seed);
  const iv = heptaIntervals(prog.mode);
  const pcsScale = new Set(iv.map((i) => (prog.tonic + i) % 12));
  const pool: number[] = [];
  for (let n = RANGE[0]; n <= RANGE[1]; n++) if (pcsScale.has(n % 12)) pool.push(n);
  const cfg = style.melody;
  const bars = prog.chords.length;
  const cellA = pick(r, cfg.cells);
  const cellB = cfg.repeatCell ? cellA : pick(r, cfg.cells.filter((c) => c !== cellA).concat(cfg.cells.length === 1 ? [cellA] : []));
  const contours = new Map<string, number[]>();
  const events: NoteEvent[] = [];
  let idx = pool.findIndex((n) => n >= 67);

  const chordIdxs = (c: ChordInfo) => pool.map((n, i) => (c.pcs.includes(n % 12) ? i : -1)).filter((i) => i >= 0);
  const nearestTone = (c: ChordInfo, from: number, avoid = false) => {
    const tones = chordIdxs(c);
    if (!tones.length) return from;
    const sorted = [...tones].sort((a, b) => Math.abs(a - from) - Math.abs(b - from));
    const near = sorted.filter((i) => !(avoid && i === from));
    return (near.length ? near : sorted)[r() < 0.25 && near.length > 1 ? 1 : 0];
  };
  const clamp = (i: number) => Math.max(0, Math.min(pool.length - 1, i));
  let dir = 1;

  for (let bar = 0; bar < bars; bar++) {
    const chord = prog.chords[bar];
    const slot = bar % 4;
    const useA = slot % 2 === 0;
    const cell = useA ? cellA : cellB;
    const key = useA ? 'A' : 'B';
    const replay = contours.get(key);
    const deltas: number[] = [];
    const fresh = !replay;
    const mutate = replay && r() < 0.5 ? Math.floor(r() * replay.length) : -1;
    cell.forEach((h, i) => {
      const strongTone = h.beat === 0 || h.beat === 2 || (Number.isInteger(h.beat) && r() < 0.5);
      let next: number;
      if (i === 0) {
        next = nearestTone(chord, idx, true);
        deltas.push(0);
      } else {
        let d: number;
        if (replay) d = replay[i] + (i === mutate ? (r() < 0.5 ? 1 : -1) : 0);
        else {
          if (r() < 0.22) dir = -dir;
          const size = r() < cfg.leapProb ? 2 + Math.floor(r() * 2) : 1;
          d = dir * size;
        }
        deltas.push(d);
        next = idx + d;
        if (next < 0 || next >= pool.length) { dir = -dir; next = clamp(idx - d); }
        if (strongTone && !chord.pcs.includes(pool[next] % 12)) next = nearestTone(chord, next);
      }
      next = clamp(next);
      idx = next;
      if (r() < cfg.restProb) return;
      const last = bar === bars - 1 && i === cell.length - 1;
      if (last) {
        idx = chordIdxs(chord).sort((a, b) => Math.abs(a - idx) - Math.abs(b - idx)).find((j) => pool[j] % 12 === chord.rootPc) ?? idx;
      }
      events.push({
        track: 'melody', note: pool[idx], beat: bar * 4 + h.beat,
        len: last ? 4 - h.beat : h.len * 0.95,
        velocity: Math.round((strongTone ? 96 : 82) + r() * 8),
      });
    });
    if (fresh) contours.set(key, deltas);
  }
  // Monophonique : chaque note s'arrête avant la suivante.
  events.sort((a, b) => a.beat - b.beat);
  for (let i = 0; i < events.length - 1; i++) events[i].len = Math.max(0.1, Math.min(events[i].len, events[i + 1].beat - events[i].beat));
  return events;
}

// ---------- Rendu en événements ----------
export function renderEvents(prog: Progression, style: Style, melody: NoteEvent[] = []): NoteEvent[] {
  const ev: NoteEvent[] = [];
  prog.chords.forEach((c, bar) => {
    const t0 = bar * 4;
    const next = prog.chords[(bar + 1) % prog.chords.length];
    const arp = [...c.notes, c.notes[0] + 12];
    const arpSeq = [...arp, ...arp.slice(1, -1).reverse()];
    style.chordHits.forEach((h, i) => {
      const vel = h.vel ?? 80;
      if (style.chordArp) ev.push({ track: 'chords', note: arpSeq[i % arpSeq.length], beat: t0 + h.beat, len: h.len, velocity: vel });
      else c.notes.forEach((n) => ev.push({ track: 'chords', note: n, beat: t0 + h.beat, len: h.len, velocity: vel }));
    });
    style.bassHits.forEach((h) => {
      let n = c.bass;
      if (h.kind === 'oct') n += 12;
      else if (h.kind === 'fifth') n += c.quality === 'dim' || c.quality === 'm7b5' || c.quality === 'dim7' ? 6 : 7;
      else if (h.kind === 'third') n += c.intervals[1];
      else if (h.kind === 'approach') {
        const target = next.bass;
        n = target + (bar % 2 === 0 ? -1 : 1);
        if (n < 36) n += 12;
      }
      ev.push({ track: 'bass', note: n, beat: t0 + h.beat, len: h.len, velocity: h.vel ?? 84 });
    });
  });
  return [...ev, ...melody].sort((a, b) => a.beat - b.beat);
}

// ---------- Fichier MIDI (SMF type 1) ----------
const TICKS = 480;
const TRACK_META: { id: TrackId; name: string }[] = [
  { id: 'chords', name: 'Accords' }, { id: 'bass', name: 'Basse' }, { id: 'melody', name: 'Mélodie' },
];

function vlq(n: number): number[] {
  const out = [n & 0x7f];
  while ((n >>= 7) > 0) out.unshift((n & 0x7f) | 0x80);
  return out;
}
const u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const u16 = (n: number) => [(n >> 8) & 255, n & 255];

/** Trois pistes (Accords/Basse/Mélodie → canaux 1/2/3), tempo et signature 4/4 dans la première. */
export function toMidiFile(events: NoteEvent[], bpm: number): Uint8Array {
  const tracks = TRACK_META.map((t, ti) => {
    const data: number[] = [];
    const name = Array.from(new TextEncoder().encode(t.name));
    data.push(0, 0xff, 0x03, ...vlq(name.length), ...name);
    if (ti === 0) {
      const us = Math.round(60_000_000 / bpm);
      data.push(0, 0xff, 0x51, 0x03, (us >> 16) & 255, (us >> 8) & 255, us & 255);
      data.push(0, 0xff, 0x58, 0x04, 4, 2, 24, 8);
    }
    const msgs: { tick: number; order: number; bytes: number[] }[] = [];
    events.filter((e) => e.track === t.id).forEach((e) => {
      const on = Math.round(e.beat * TICKS);
      const off = Math.max(on + 1, Math.round((e.beat + e.len) * TICKS));
      msgs.push({ tick: on, order: 1, bytes: [0x90 | ti, e.note & 127, Math.max(1, Math.min(127, e.velocity))] });
      msgs.push({ tick: off, order: 0, bytes: [0x80 | ti, e.note & 127, 0] });
    });
    msgs.sort((a, b) => a.tick - b.tick || a.order - b.order);
    let last = 0;
    for (const m of msgs) { data.push(...vlq(m.tick - last), ...m.bytes); last = m.tick; }
    data.push(0, 0xff, 0x2f, 0x00);
    return [0x4d, 0x54, 0x72, 0x6b, ...u32(data.length), ...data];
  });
  return new Uint8Array([0x4d, 0x54, 0x68, 0x64, ...u32(6), ...u16(1), ...u16(tracks.length), ...u16(TICKS), ...tracks.flat()]);
}

/** Texte à copier : « Cm | A♭ | E♭ | B♭ ». */
export function chordsToText(prog: Progression, styleName: string, bpm: number): string {
  const key = `${spellPc(prog.tonic, prog.tonic, prog.mode)} ${MODES.find((m) => m.id === prog.mode)?.name.toLowerCase() ?? ''}`;
  return `${styleName} · ${key} · ${bpm} bpm\n${prog.chords.map((c) => c.name).join(' | ')}\n${prog.romans.join(' | ')}`;
}
