// Assistant de composition : styles, progressions en chiffres romains, voicings, basse, mélodie, export MIDI.
// Logique pure : le hasard vient d'une graine injectable (mulberry32), donc tout est reproductible et testable.
import { scaleById } from './theory';

export type ModeId = 'major' | 'minor' | 'dorian' | 'mixolydian';
export type TrackId = 'chords' | 'bass' | 'melody';
export type Fn = 'T' | 'S' | 'D';

export interface NoteEvent { track: TrackId; note: number; beat: number; len: number; velocity: number }

export const MODES: { id: ModeId; name: string }[] = [
  { id: 'major', name: 'Majeur' },
  { id: 'minor', name: 'Mineur' },
  { id: 'dorian', name: 'Dorien' },
  { id: 'mixolydian', name: 'Mixolydien' },
];

export const TONIC_NAMES = ['Do', 'Ré♭', 'Ré', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
const LETTERS = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];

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
  templates: string[][];
  chordArp: boolean; chordHits: Hit[];
  bassHits: BassHit[];
  melody: MelodyCfg;
}

const eighths = (len: number, vel = 80): Hit[] => Array.from({ length: 8 }, (_, i) => ({ beat: i * 0.5, len, vel: i % 2 ? vel - 12 : vel }));
const sixteenths: Hit[] = Array.from({ length: 16 }, (_, i) => ({ beat: i * 0.25, len: 0.24, vel: i % 4 === 0 ? 84 : 66 }));

export const STYLES: Style[] = [
  {
    id: 'epic', name: 'Épique / trailer', color: '#d6455d',
    description: 'Accords tenus, basse en ostinato de croches, mélodie lente aux notes longues : le souffle des trailers.',
    bpm: [80, 100], modes: ['minor'], defaultMode: 'minor',
    templates: [['i', 'VI', 'III', 'VII'], ['i', 'VI', 'VII', 'i'], ['i', 'iv', 'VI', 'V'], ['i', '♭VI', '♭VII', 'i']],
    chordArp: false, chordHits: [{ beat: 0, len: 4, vel: 78 }],
    bassHits: Array.from({ length: 8 }, (_, i) => ({ beat: i * 0.5, len: 0.45, kind: 'root' as const, vel: i === 0 ? 100 : 78 })),
    melody: { cells: [[{ beat: 0, len: 2 }, { beat: 2, len: 2 }], [{ beat: 0, len: 3 }, { beat: 3, len: 1 }], [{ beat: 0, len: 1.5 }, { beat: 1.5, len: 0.5 }, { beat: 2, len: 2 }]], restProb: 0, leapProb: 0.15, repeatCell: false },
  },
  {
    id: 'electro', name: 'Électro orchestrale', color: '#3b7de8',
    description: 'Arpèges de doubles croches, basse sur les temps et petits motifs mélodiques qui reviennent en boucle.',
    bpm: [118, 124], modes: ['minor', 'dorian'], defaultMode: 'minor',
    templates: [['i', 'VI', 'III', 'VII'], ['i', 'v', 'VI', 'IV'], ['vi', 'IV', 'I', 'V']],
    chordArp: true, chordHits: sixteenths,
    bassHits: [0, 1, 2, 3].map((b) => ({ beat: b, len: 0.9, kind: 'root' as const, vel: b === 0 ? 100 : 86 })),
    melody: { cells: [[{ beat: 0, len: 0.5 }, { beat: 0.5, len: 0.5 }, { beat: 1, len: 1 }, { beat: 2, len: 0.5 }, { beat: 2.5, len: 0.5 }, { beat: 3, len: 1 }], [{ beat: 0, len: 0.75 }, { beat: 0.75, len: 0.75 }, { beat: 1.5, len: 0.5 }, { beat: 2, len: 2 }]], restProb: 0, leapProb: 0.2, repeatCell: true },
  },
  {
    id: 'house', name: 'House', color: '#f2661a',
    description: 'Stabs d’accords sur les contretemps, basse syncopée, mélodie rare : ça donne envie de bouger.',
    bpm: [120, 126], modes: ['dorian', 'minor'], defaultMode: 'dorian',
    templates: [['i7', 'i7', 'iv7', 'iv7'], ['ii7', 'V7', 'Imaj7'], ['vi7', 'ii7', 'V7']],
    chordArp: false, chordHits: [0.5, 1.5, 2.5, 3.5].map((b) => ({ beat: b, len: 0.3, vel: 88 })),
    bassHits: [{ beat: 0, len: 0.75, kind: 'root', vel: 100 }, { beat: 1.5, len: 0.5, kind: 'root' }, { beat: 2.75, len: 0.25, kind: 'oct' }, { beat: 3.5, len: 0.5, kind: 'fifth' }],
    melody: { cells: [[{ beat: 1.5, len: 0.5 }, { beat: 2.5, len: 1 }], [{ beat: 0.5, len: 0.5 }, { beat: 3, len: 1 }]], restProb: 0.45, leapProb: 0.25, repeatCell: false },
  },
  {
    id: 'glitch', name: 'Glitch-hop / électro-funk', color: '#1db57a',
    description: 'Coups d’accords courts et syncopés, basse funky avec octaves, petites phrases mélodiques.',
    bpm: [95, 110], modes: ['dorian', 'mixolydian'], defaultMode: 'dorian',
    templates: [['i7', 'i7', 'IV7', 'IV7'], ['I7', '♭VII', 'IV', 'I7']],
    chordArp: false, chordHits: [{ beat: 0, len: 0.3, vel: 92 }, { beat: 0.75, len: 0.2 }, { beat: 1.5, len: 0.3, vel: 88 }, { beat: 2.5, len: 0.2 }, { beat: 3.25, len: 0.4, vel: 90 }],
    bassHits: [{ beat: 0, len: 0.5, kind: 'root', vel: 100 }, { beat: 0.75, len: 0.25, kind: 'oct' }, { beat: 1.5, len: 0.25, kind: 'root' }, { beat: 2, len: 0.5, kind: 'root' }, { beat: 2.75, len: 0.25, kind: 'oct' }, { beat: 3, len: 0.25, kind: 'fifth' }, { beat: 3.5, len: 0.25, kind: 'oct' }, { beat: 3.75, len: 0.25, kind: 'approach' }],
    melody: { cells: [[{ beat: 0.5, len: 0.25 }, { beat: 0.75, len: 0.25 }, { beat: 1.5, len: 0.5 }, { beat: 2.5, len: 0.25 }, { beat: 2.75, len: 0.25 }, { beat: 3, len: 0.75 }], [{ beat: 0, len: 0.5 }, { beat: 1, len: 0.25 }, { beat: 1.25, len: 0.25 }, { beat: 2, len: 1 }]], restProb: 0.15, leapProb: 0.25, repeatCell: false },
  },
  {
    id: 'jazz', name: 'Jazz fusion', color: '#d99a0b',
    description: 'Accords de septième en comping, basse marchante en noires, mélodie plus dense et sinueuse.',
    bpm: [90, 110], modes: ['dorian', 'major'], defaultMode: 'dorian',
    templates: [['ii7', 'V7', 'Imaj7', 'vi7'], ['Imaj7', 'Imaj7', 'IVmaj7', 'IVmaj7'], ['iii7', 'vi7', 'ii7', 'V7']],
    chordArp: false, chordHits: [{ beat: 0, len: 1.5, vel: 80 }, { beat: 1.5, len: 0.5, vel: 70 }, { beat: 2.5, len: 1, vel: 76 }, { beat: 3.5, len: 0.4, vel: 66 }],
    bassHits: [{ beat: 0, len: 0.95, kind: 'root', vel: 96 }, { beat: 1, len: 0.95, kind: 'third' }, { beat: 2, len: 0.95, kind: 'fifth' }, { beat: 3, len: 0.95, kind: 'approach' }],
    melody: { cells: [[0, 0.5, 1, 1.5, 2, 2.5, 3].map((b) => ({ beat: b, len: 0.5 })), [{ beat: 0, len: 0.5 }, { beat: 0.5, len: 0.5 }, { beat: 1, len: 0.5 }, { beat: 1.5, len: 1 }, { beat: 2.5, len: 0.5 }, { beat: 3, len: 0.5 }, { beat: 3.5, len: 0.5 }]], restProb: 0.08, leapProb: 0.3, repeatCell: false },
  },
  {
    id: 'indie', name: 'Indie pop', color: '#e0559a',
    description: 'Accords en croches régulières, basse en noires et mélodie chantante à la Tame Impala.',
    bpm: [100, 120], modes: ['major'], defaultMode: 'major',
    templates: [['I', 'V', 'vi', 'IV'], ['I', 'iii', 'IV', 'iv'], ['vi', 'IV', 'I', 'V']],
    chordArp: false, chordHits: eighths(0.42, 76),
    bassHits: [0, 1, 2, 3].map((b) => ({ beat: b, len: 0.9, kind: b === 3 ? 'fifth' as const : 'root' as const, vel: b === 0 ? 98 : 84 })),
    melody: { cells: [[{ beat: 0, len: 1 }, { beat: 1, len: 0.5 }, { beat: 1.5, len: 0.5 }, { beat: 2, len: 2 }], [{ beat: 0.5, len: 0.5 }, { beat: 1, len: 1 }, { beat: 2, len: 1 }, { beat: 3, len: 1 }]], restProb: 0.05, leapProb: 0.2, repeatCell: false },
  },
];

export function styleById(id: string): Style {
  const s = STYLES.find((x) => x.id === id);
  if (!s) throw new Error(`Style inconnu : ${id}`);
  return s;
}

// ---------- Chiffres romains ----------
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const NUMERALS = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii'];
const ROMAN_RE = /^([♭b♯#]?)(VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)(°7|°|ø7|ø)?(maj7|7|sus4|sus2)?$/;

type Quality = 'maj' | 'min' | 'dim' | 'dim7' | 'm7b5' | 'dom7' | 'min7' | 'maj7' | 'sus2' | 'sus4';
const Q_INTERVALS: Record<Quality, number[]> = {
  maj: [0, 4, 7], min: [0, 3, 7], dim: [0, 3, 6], dim7: [0, 3, 6, 9], m7b5: [0, 3, 6, 10],
  dom7: [0, 4, 7, 10], min7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], sus2: [0, 2, 7], sus4: [0, 5, 7],
};
const Q_SYMBOL: Record<Quality, string> = { maj: '', min: 'm', dim: '°', dim7: '°7', m7b5: 'ø', dom7: '7', min7: 'm7', maj7: 'maj7', sus2: 'sus2', sus4: 'sus4' };

export interface ParsedRoman { acc: number; degree: number; upper: boolean; quality: Quality }

export function parseRoman(roman: string): ParsedRoman {
  const m = ROMAN_RE.exec(roman.trim());
  if (!m) throw new Error(`Chiffre romain illisible : ${roman}`);
  const [, accS, num, dimS, ext] = m;
  const upper = num === num.toUpperCase();
  const degree = NUMERALS.indexOf(num.toLowerCase());
  const acc = accS === '♭' || accS === 'b' ? -1 : accS ? 1 : 0;
  let quality: Quality;
  if (dimS?.startsWith('°')) quality = dimS === '°7' || ext === '7' ? 'dim7' : 'dim';
  else if (dimS?.startsWith('ø')) quality = 'm7b5';
  else if (ext === 'sus4' || ext === 'sus2') quality = ext;
  else if (ext === 'maj7') quality = 'maj7';
  else if (ext === '7') quality = upper ? 'dom7' : 'min7';
  else quality = upper ? 'maj' : 'min';
  return { acc, degree, upper, quality };
}

function heptaIntervals(mode: ModeId): number[] {
  return scaleById(mode).intervals;
}

export interface ChordInfo {
  roman: string; name: string; symbol: string; rootPc: number; quality: Quality;
  intervals: number[]; pcs: number[]; notes: number[]; bass: number; fn: Fn;
}

function functionOf(p: ParsedRoman): Fn {
  if (p.acc < 0 && p.degree === 6) return 'S';
  if (p.acc < 0 && p.degree === 5) return 'S';
  if (p.degree === 0 || p.degree === 2) return 'T';
  if (p.degree === 5) return 'T';
  if (p.degree === 1 || p.degree === 3) return 'S';
  return 'D';
}

const MINOR_NAT = [0, 2, 3, 5, 7, 8, 10];
const MINOR_FAMILY: ModeId[] = ['minor', 'dorian', 'phrygian', 'harmonic-minor'] as ModeId[];

/**
 * Gamme de référence pour lire des chiffres romains : une grille construite sur « I » se lit en majeur,
 * une grille sur « i » se lit en mineur naturel (convention des chiffres romains). Sinon, selon la famille du mode.
 * La qualité (majeur/mineur) vient toujours de la casse du chiffre : en dorien, « IV7 » donne bien Fa7 en Do.
 */
export function referenceScale(romans: string[], mode: ModeId): 'major' | 'minor' {
  const bare = romans.map((r) => { try { return parseRoman(r); } catch { return null; } }).filter((p) => p && p.acc === 0 && p.degree === 0);
  if (bare.some((p) => p!.upper)) return 'major';
  if (bare.some((p) => !p!.upper)) return 'minor';
  return MINOR_FAMILY.includes(mode) ? 'minor' : 'major';
}

/** Chiffre romain → accord (sans voicing). Les chiffres nus suivent la gamme de référence, ♭/♯ sont relatifs à la gamme majeure. */
export function resolveChord(roman: string, tonic: number, mode: ModeId, ref: 'major' | 'minor' = MINOR_FAMILY.includes(mode) ? 'minor' : 'major'): Omit<ChordInfo, 'notes' | 'bass'> {
  const p = parseRoman(roman);
  const rel = p.acc === 0 ? (ref === 'major' ? MAJOR : MINOR_NAT)[p.degree] : MAJOR[p.degree] + p.acc;
  const rootPc = (((tonic + rel) % 12) + 12) % 12;
  const intervals = Q_INTERVALS[p.quality];
  const symbol = Q_SYMBOL[p.quality];
  return {
    roman, rootPc, quality: p.quality, intervals, symbol, name: LETTERS[rootPc] + symbol,
    pcs: intervals.map((i) => (rootPc + i) % 12), fn: functionOf(p),
  };
}

/** Toutes les dispositions serrées (renversements, décalages d'octave) d'un accord dans C3..G5. */
function voicingCandidates(rootPc: number, intervals: number[]): number[][] {
  const out: number[][] = [];
  for (let inv = 0; inv < intervals.length; inv++) {
    const rot = [...intervals.slice(inv), ...intervals.slice(0, inv).map((i) => i + 12)];
    const base = rot.map((i) => rootPc + i); // ascendant, à partir d'une hauteur relative
    for (let low = 48; low <= 79; low++) {
      if (low % 12 !== base[0] % 12) continue;
      const notes = base.map((n) => n - base[0] + low);
      if (notes[notes.length - 1] <= 79) out.push(notes);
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
  const ref = referenceScale(romans, mode);
  let prev: number[] | null = null;
  for (const roman of romans) {
    const c = resolveChord(roman, tonic, mode, ref);
    const cands = voicingCandidates(c.rootPc, c.intervals);
    let best = cands[0], bestScore = Infinity;
    for (const v of cands) {
      const centre = Math.abs(mean(v) - 64);
      const score = prev ? motion(prev, v) + 0.05 * centre : centre;
      if (score < bestScore) { bestScore = score; best = v; }
    }
    prev = best;
    out.push({ ...c, notes: best, bass: 36 + c.rootPc });
  }
  return out;
}

export interface Progression { tonic: number; mode: ModeId; romans: string[]; chords: ChordInfo[] }

export function makeProgression(romans: string[], tonic: number, mode: ModeId): Progression {
  return { tonic, mode, romans, chords: voiceChords(romans, tonic, mode) };
}

/** Une carte d'accord par mesure ; un gabarit de 2-3 accords est étalé sur 4 mesures. */
export function generateProgression(style: Style, tonic: number, mode: ModeId, bars: 4 | 8, seed: number, keep?: (string | null)[]): Progression {
  const r = mulberry32(seed);
  const tpl = pick(r, style.templates);
  const four = tpl.length === 4 ? [...tpl] : tpl.length === 3 ? [tpl[0], tpl[0], tpl[1], tpl[2]] : [tpl[0], tpl[0], tpl[1], tpl[1]];
  let romans = four;
  if (bars === 8) {
    const second = [...four];
    // 2e passage : on tourne autour d'une dominante pour relancer la boucle.
    if (r() < 0.7 && !/^V/i.test(second[3]) ) second[3] = style.id === 'indie' || style.id === 'jazz' || mode === 'major' ? 'V' : 'V7';
    romans = [...four, ...second];
  }
  if (keep) romans = romans.map((x, i) => keep[i] ?? x);
  return makeProgression(romans, tonic, mode);
}

// ---------- Substitutions ----------
export interface Substitution { roman: string; why: string }

export function substitutions(roman: string, ctx: { tonic: number; mode: ModeId }): Substitution[] {
  const p = parseRoman(roman);
  const minorish = ctx.mode === 'minor' || ctx.mode === 'dorian';
  const seventh = ['dom7', 'min7', 'maj7', 'm7b5', 'dim7'].includes(p.quality);
  const cands: Substitution[] = [];
  const add = (r: string, why: string) => cands.push({ roman: r, why });
  const lc = (s: string) => s.toLowerCase();
  const num = NUMERALS[p.degree];
  const bare = (p.acc < 0 ? '♭' : '') + (p.upper ? num.toUpperCase() : num);

  if (p.acc === 0) {
    if (p.degree === 0) {
      if (p.upper) { add('vi', 'Relatif mineur : mêmes notes à deux près, même fonction tonique, mais plus tendre.'); add('iii', 'Autre accord de couleur tonique, plus suspendu et rêveur.'); }
      else { add('III', 'Relatif majeur : plus lumineux, tu gardes la même tonalité.'); add('VI', 'Partage deux notes avec le i et ouvre l’harmonie vers le haut.'); }
    } else if (p.degree === 3) {
      if (p.upper) { add('ii', 'Même fonction sous-dominante, un peu plus doux et jazzy.'); add('iv', 'Emprunt au mode mineur : la touche mélancolique qui fait fondre.'); }
      else { add('IV', 'Le IV majeur du dorien : plus ouvert, très groovy.'); add('VI', 'Partage deux notes avec iv et monte d’un cran en émotion.'); add('♭II', 'Accord napolitain : classique dramatique, parfait pour l’épique.'); }
    } else if (p.degree === 4) {
      add('vii°', 'Même fonction dominante, tension plus instable qui tire vers la tonique.');
      if (!p.upper) add('V', 'V majeur (comme en mineur harmonique) : une vraie résolution vers i.');
      if (p.upper) add('♭II7', 'Substitution tritonique : même tension, basse qui descend d’un demi-ton.');
    } else if (p.degree === 5) {
      if (!p.upper) { add('I', 'Relatif majeur : même couleur, version éclaircie.'); add('IV', 'Partage deux notes avec vi, fonction sous-dominante : la boucle respire.'); }
      else { add('♭VI', 'Emprunt modal : couleur « film » épique.'); add('iv', 'Plus sombre, tout en gardant la descente.'); }
    } else if (p.degree === 1) {
      add('IV', 'Même fonction sous-dominante, plus franc.');
    }
    if (!minorish && p.degree === 3 && p.upper) add('♭VII', 'Emprunt mixolydien : un côté rock/pop qui ouvre la porte.');
  } else if (p.acc < 0 && p.degree === 6) {
    add('IV', 'Même fonction sous-dominante, plus stable.');
    add('v', 'Dominante mineure : tension plus douce.');
  } else if (p.acc < 0 && p.degree === 5) {
    add('IV', 'Même fonction sous-dominante, sans l’emprunt.');
    add('iv', 'Emprunt voisin : plus sombre, plus intime.');
  }

  if (!seventh && p.quality !== 'dim') add(`${bare}7`, p.upper ? 'Ajoute la septième de dominante : plus de tension, envie d’avancer.' : 'Ajoute la septième : couleur plus chaude et plus riche.');
  if (!seventh && p.upper && p.quality !== 'dim') add(`${bare}maj7`, 'Septième majeure : velouté, planant, très cinéma.');
  if (seventh && p.quality !== 'dim7') add(bare, 'Retire la septième : retour à un accord plus simple et plus franc.');
  if (p.quality === 'maj' || p.quality === 'min' || p.quality === 'dom7' || p.quality === 'min7') {
    add(`${p.upper ? num.toUpperCase() : num}sus4`.replace(/^/, p.acc < 0 ? '♭' : ''), 'Suspendu : la tierce disparaît, l’accord attend une résolution.');
  }
  const seen = new Set([roman]);
  const out: Substitution[] = [];
  for (const c of cands) {
    if (seen.has(c.roman)) continue;
    try { parseRoman(c.roman); } catch { continue; }
    seen.add(c.roman);
    out.push(c);
  }
  void lc;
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
  const key = `${LETTERS[prog.tonic]} ${MODES.find((m) => m.id === prog.mode)?.name.toLowerCase() ?? ''}`;
  return `${styleName} · ${key} · ${bpm} bpm\n${prog.chords.map((c) => c.name).join(' | ')}\n${prog.romans.join(' | ')}`;
}
