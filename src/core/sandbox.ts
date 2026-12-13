// Bac à sable : verrouillage de gamme (comme le mode Scale de Live 12) et accords à une touche (comme le Chord Mode du Launchkey).
import { ROMAN, pitchClass } from './theory';

export type LockMode = 'off' | 'ignore' | 'snap';

const scalePcs = (tonic: number, intervals: number[]) => intervals.map((i) => (tonic + i) % 12);

/** Note hors gamme : null (ignorée) ou ramenée à la note de la gamme la plus proche (à égalité, vers le bas). */
export function lockNote(note: number, tonic: number, intervals: number[], mode: LockMode): number | null {
  if (mode === 'off') return note;
  const set = new Set(scalePcs(tonic, intervals));
  if (set.has(pitchClass(note))) return note;
  if (mode === 'ignore') return null;
  for (let d = 1; d <= 6; d++) {
    if (set.has(pitchClass(note - d))) return note - d;
    if (set.has(pitchClass(note + d))) return note + d;
  }
  return note;
}

export interface OneKeyChord { notes: number[]; name: string; roman: string }

const QUAL: { iv: number[]; sym: string; lower: boolean; deg?: string }[] = [
  { iv: [4, 7, 11], sym: 'maj7', lower: false },
  { iv: [4, 7, 10], sym: '7', lower: false },
  { iv: [3, 7, 10], sym: 'm7', lower: true },
  { iv: [3, 6, 10], sym: 'ø7', lower: true, deg: 'ø7' },
  { iv: [3, 6, 9], sym: '°7', lower: true, deg: '°7' },
  { iv: [3, 7, 11], sym: 'm(maj7)', lower: true },
  { iv: [4, 8, 11], sym: '+maj7', lower: false },
  { iv: [4, 7], sym: '', lower: false },
  { iv: [3, 7], sym: 'm', lower: true },
  { iv: [3, 6], sym: '°', lower: true, deg: '°' },
  { iv: [4, 8], sym: '+', lower: false, deg: '+' },
];

/**
 * Accord de la gamme bâti sur la note jouée (on empile une note sur deux de la gamme).
 * Renvoie null si la note n'est pas dans la gamme.
 */
export function chordOnNote(note: number, tonic: number, intervals: number[], size: 3 | 4, names: readonly string[]): OneKeyChord | null {
  const pcs = scalePcs(tonic, intervals);
  const idx = pcs.indexOf(pitchClass(note));
  if (idx < 0) return null;
  const n = intervals.length;
  const rel = (j: number) => intervals[j % n] + 12 * Math.floor(j / n);
  const notes = Array.from({ length: size }, (_, k) => note + rel(idx + 2 * k) - rel(idx));
  const iv = notes.slice(1).map((x) => x - notes[0]);
  const q = QUAL.find((c) => c.iv.length === iv.length && c.iv.every((v, i) => v === iv[i]));
  const numeral = ROMAN[idx] ?? String(idx + 1);
  const rootName = names[pitchClass(note)];
  if (!q) return { notes, name: rootName + ' (' + iv.join('-') + ')', roman: numeral };
  const roman = (q.lower ? numeral.toLowerCase() : numeral) + (q.deg ?? (size === 4 ? (q.sym === 'maj7' ? 'maj7' : q.sym.includes('7') ? '7' : '') : ''));
  return { notes, name: rootName + q.sym, roman };
}
