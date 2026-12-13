// Entraînement auditif « fonctionnel » : on installe la tonalité avec une cadence I–IV–V–I,
// puis on pose la question. Logique pure : les tirages utilisent un générateur à graine injectable.
import { CHORDS, ROMAN, chordNotes, diatonicTriad, pcName, pitchClass, scaleById } from './theory';
import { complete } from './progress';

export type EarKind = 'degree' | 'interval' | 'chord' | 'progression';
export type Rng = () => number;

export interface EarPlayback {
  cadence?: number[][];
  notes?: number[];
  chords?: number[][];
  harmonic?: boolean;
}

export interface EarQuestion {
  id: string;
  kind: EarKind;
  level: number;
  playback: EarPlayback;
  choices: string[];
  answerIndex: number;
  /** Pour répondre en jouant : la hauteur attendue (n'importe quelle octave). */
  answerNotes?: number[];
  explain: string;
}

export const SERIES_LENGTH = 10;
export const PASS_SCORE = 8;

// ---------- Générateur à graine (mulberry32) ----------

export function makeRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T,>(rng: Rng, arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)];
const randInt = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1));

function shuffle<T>(rng: Rng, arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Méta des types ----------

export const EAR_KINDS: { kind: EarKind; title: string; blurb: string; levels: number; levelLabels: string[] }[] = [
  { kind: 'degree', title: 'Degrés', blurb: 'Une cadence pose la tonalité, puis une note : quel degré est-ce ?', levels: 4,
    levelLabels: ['Degrés 1, 3, 5', 'Degrés 1 à 5', 'Les 7 degrés', 'Mineur naturel'] },
  { kind: 'interval', title: 'Intervalles', blurb: 'Deux notes : quelle distance les sépare ?', levels: 3,
    levelLabels: ['Tierce, quinte, octave', '+ tierce min., quarte, seconde', 'Tous, + harmoniques'] },
  { kind: 'chord', title: 'Accords', blurb: 'Reconnais la couleur d’un accord : majeur, mineur, sus, septièmes…', levels: 4,
    levelLabels: ['Majeur / mineur', '+ diminué, augmenté', '+ sus2, sus4', '+ septièmes'] },
  { kind: 'progression', title: 'Progressions', blurb: 'Quatre accords s’enchaînent : retrouve la grille en chiffres romains.', levels: 3,
    levelLabels: ['Majeur', 'Mineur', 'Majeur et mineur'] },
];

export function kindMeta(kind: EarKind) {
  return EAR_KINDS.find((k) => k.kind === kind)!;
}

// ---------- Cadence ----------

const KEY_PCS = [0, 2, 5, 7, 9]; // Do, Ré, Fa, Sol, La

/**
 * Cadence qui installe la tonalité autour de `tonic` : I–IV–V–I en majeur ;
 * en mineur naturel i–iv–♭VII–i (pas de V majeur : sa sensible contredirait le 7e degré naturel demandé ensuite).
 */
export function cadenceFor(tonic: number, minor = false): number[][] {
  const t = tonic;
  if (minor) return [[t, t + 3, t + 7], [t + 5, t + 8, t + 12], [t - 2, t + 2, t + 5], [t, t + 3, t + 7]];
  return [[t, t + 4, t + 7], [t + 5, t + 9, t + 12], [t + 7, t + 11, t + 14], [t, t + 4, t + 7]];
}

// ---------- Degrés ----------

const DEGREE_NAMES_MAJOR = ['Tonique', 'Sus-tonique', 'Médiante', 'Sous-dominante', 'Dominante', 'Sus-dominante', 'Sensible'];
const DEGREE_NAMES_MINOR = ['Tonique', 'Sus-tonique', 'Médiante', 'Sous-dominante', 'Dominante', 'Sus-dominante', 'Sous-tonique'];
const DEGREE_POOLS: number[][] = [[1, 3, 5], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5, 6, 7], [1, 2, 3, 4, 5, 6, 7]];

export function degreeChoices(level: number): string[] {
  const names = level >= 4 ? DEGREE_NAMES_MINOR : DEGREE_NAMES_MAJOR;
  return DEGREE_POOLS[level - 1].map((d) => `${d} · ${names[d - 1]}`);
}

function genDegree(rng: Rng, level: number, id: string): EarQuestion {
  const minor = level >= 4;
  const pool = DEGREE_POOLS[level - 1];
  const tonicPc = pick(rng, KEY_PCS);
  const scale = scaleById(minor ? 'minor' : 'major');
  const degree = pick(rng, pool);
  const tonic = 60 + tonicPc;
  const note = tonic + scale.intervals[degree - 1];
  const choices = degreeChoices(level);
  const names = minor ? DEGREE_NAMES_MINOR : DEGREE_NAMES_MAJOR;
  return {
    id, kind: 'degree', level,
    playback: { cadence: cadenceFor(48 + tonicPc, minor), notes: [note] },
    choices,
    answerIndex: pool.indexOf(degree),
    answerNotes: [note],
    explain: `C’était le degré ${degree} (${names[degree - 1].toLowerCase()}) de ${pcName(tonicPc)} ${minor ? 'mineur' : 'majeur'} : la note ${pcName(note)}.`,
  };
}

// ---------- Intervalles ----------

export const INTERVAL_NAMES: Record<number, string> = {
  1: 'Seconde mineure', 2: 'Seconde majeure', 3: 'Tierce mineure', 4: 'Tierce majeure', 5: 'Quarte juste', 6: 'Triton',
  7: 'Quinte juste', 8: 'Sixte mineure', 9: 'Sixte majeure', 10: 'Septième mineure', 11: 'Septième majeure', 12: 'Octave',
};
const INTERVAL_HINTS: Record<number, string> = {
  1: 'très serrée, tendue (le thème des « Dents de la mer »)', 2: 'un pas franc, comme « Frère Jacques »', 3: 'douce-amère, couleur mineure',
  4: 'claire et joyeuse, couleur majeure', 5: 'stable et ouverte (les deux premières notes de « Ah ! vous dirai-je, maman »)',
  6: 'instable, le « diable en musique »', 7: 'solide, vide et puissante, le power chord', 8: 'lyrique et nostalgique', 9: 'chaude et ouverte (« My Bonnie »)',
  10: 'bluesy, elle veut monter', 11: 'brillante, elle crie « résous-moi sur l’octave »', 12: 'la même note, version plus aiguë',
};
const INTERVAL_POOLS: number[][] = [
  [4, 7, 12],
  [2, 3, 4, 5, 7, 12],
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
];

export function intervalChoices(level: number): string[] {
  return INTERVAL_POOLS[level - 1].map((s) => INTERVAL_NAMES[s]);
}

function genInterval(rng: Rng, level: number, id: string): EarQuestion {
  const pool = INTERVAL_POOLS[level - 1];
  const semis = pick(rng, pool);
  const root = randInt(rng, 55, 67);
  const second = root + semis;
  const harmonic = level >= 3 && rng() < 0.5;
  return {
    id, kind: 'interval', level,
    playback: { notes: [root, second], harmonic },
    choices: intervalChoices(level),
    answerIndex: pool.indexOf(semis),
    answerNotes: [second],
    explain: `${INTERVAL_NAMES[semis]} : ${semis} demi-ton${semis > 1 ? 's' : ''}, ${INTERVAL_HINTS[semis]}.`,
  };
}

// ---------- Accords ----------

const CHORD_POOLS: string[][] = [
  ['maj', 'min'],
  ['maj', 'min', 'dim', 'aug'],
  ['maj', 'min', 'dim', 'aug', 'sus2', 'sus4'],
  ['maj', 'min', 'dim', 'aug', 'sus2', 'sus4', 'maj7', 'min7', 'dom7'],
];
export const CHORD_LABELS: Record<string, string> = {
  maj: 'Majeur', min: 'Mineur', dim: 'Diminué', aug: 'Augmenté', sus2: 'Sus2', sus4: 'Sus4', maj7: 'Majeur 7', min7: 'Mineur 7', dom7: '7 de dominante',
};
const CHORD_HINTS: Record<string, string> = {
  maj: 'tierce majeure + quinte juste : lumineux et stable', min: 'tierce mineure + quinte juste : plus sombre, mélancolique',
  dim: 'deux tierces mineures : tendu, il veut se résoudre', aug: 'deux tierces majeures : flottant, mystérieux, suspendu',
  sus2: 'la tierce est remplacée par une seconde : ouvert, aérien, ni majeur ni mineur', sus4: 'la tierce est remplacée par une quarte : suspendu, il réclame une résolution',
  maj7: 'majeur + septième majeure : rêveur, soyeux, jazzy', min7: 'mineur + septième mineure : doux, cool, très lo-fi',
  dom7: 'majeur + septième mineure : bluesy, il pousse vers l’accord suivant',
};

export function chordChoices(level: number): string[] {
  return CHORD_POOLS[level - 1].map((c) => CHORD_LABELS[c]);
}

function genChord(rng: Rng, level: number, id: string): EarQuestion {
  const pool = CHORD_POOLS[level - 1];
  const chordId = pick(rng, pool);
  const root = randInt(rng, 53, 64);
  const notes = chordNotes(root, chordId);
  return {
    id, kind: 'chord', level,
    playback: { chords: [notes], harmonic: true },
    choices: chordChoices(level),
    answerIndex: pool.indexOf(chordId),
    explain: `${pcName(root)} ${CHORD_LABELS[chordId].toLowerCase()} : ${CHORD_HINTS[chordId]}.`,
  };
}

// ---------- Progressions ----------

const PROG_MAJOR = [
  ['I', 'V', 'vi', 'IV'], ['vi', 'IV', 'I', 'V'], ['I', 'IV', 'V', 'I'], ['I', 'vi', 'IV', 'V'], ['I', 'IV', 'vi', 'V'], ['IV', 'I', 'V', 'vi'],
];
const PROG_MINOR = [
  ['i', 'VI', 'III', 'VII'], ['i', 'VI', 'VII', 'i'], ['i', 'iv', 'v', 'i'], ['i', 'VII', 'VI', 'VII'], ['i', 'iv', 'VII', 'III'],
];

/** Notes d'un chiffre romain (ex. 'vi', 'VII') dans la tonalité, ramenées autour du médium. */
export function romanChord(tonic: number, roman: string, minor: boolean): number[] {
  const degree = ROMAN.indexOf(roman.toUpperCase());
  const notes = diatonicTriad(tonic, minor ? 'minor' : 'major', degree);
  const avg = notes.reduce((s, n) => s + n, 0) / notes.length;
  const shift = Math.round((62 - avg) / 12) * 12;
  return notes.map((n) => n + shift);
}

const progLabel = (p: string[]) => p.join(' – ');

function genProgression(rng: Rng, level: number, id: string): EarQuestion {
  const minor = level === 2 ? true : level === 1 ? false : rng() < 0.5;
  const pool = minor ? PROG_MINOR : PROG_MAJOR;
  const answer = pick(rng, pool);
  const distractors = shuffle(rng, pool.filter((p) => p !== answer)).slice(0, 3);
  const options = shuffle(rng, [answer, ...distractors]);
  const tonicPc = pick(rng, KEY_PCS);
  const chords = answer.map((r) => romanChord(60 + tonicPc, r, minor));
  const names = answer.map((r) => {
    const deg = ROMAN.indexOf(r.toUpperCase());
    const scale = scaleById(minor ? 'minor' : 'major');
    const rootPc = pitchClass(tonicPc + scale.intervals[deg]);
    const isMin = r === r.toLowerCase();
    return `${pcName(rootPc)}${isMin ? 'm' : ''}`;
  });
  return {
    id, kind: 'progression', level,
    playback: { cadence: cadenceFor(48 + tonicPc, minor), chords, harmonic: true },
    choices: options.map(progLabel),
    answerIndex: options.indexOf(answer),
    explain: `${progLabel(answer)} en ${pcName(tonicPc)} ${minor ? 'mineur' : 'majeur'} : ${names.join(' – ')}.`,
  };
}

// ---------- API ----------

export function generateQuestion(kind: EarKind, level: number, rng: Rng, id = `${kind}-${level}-q`): EarQuestion {
  const max = kindMeta(kind).levels;
  const lv = Math.max(1, Math.min(max, level));
  switch (kind) {
    case 'degree': return genDegree(rng, lv, id);
    case 'interval': return genInterval(rng, lv, id);
    case 'chord': return genChord(rng, lv, id);
    case 'progression': return genProgression(rng, lv, id);
  }
}

/** Une série de 10 questions (on évite de répéter deux fois de suite la même réponse quand c'est possible). */
export function generateSeries(kind: EarKind, level: number, seed: number = Date.now()): EarQuestion[] {
  const rng = makeRng(seed);
  const out: EarQuestion[] = [];
  let guard = 0;
  while (out.length < SERIES_LENGTH) {
    const q = generateQuestion(kind, level, rng, `${kind}-${level}-${seed}-${out.length}`);
    const prev = out[out.length - 1];
    if (prev && q.explain === prev.explain && guard++ < 20) continue;
    out.push(q);
  }
  return out;
}

// ---------- Maîtrise & historique ----------

const STORE_KEY = 'maestro.ear';
type Store = Record<string, number>; // 'kind-niveau' -> meilleur score

function readStore(): Store {
  try {
    if (typeof localStorage === 'undefined') return {};
    return JSON.parse(localStorage.getItem(STORE_KEY) ?? '{}') as Store;
  } catch {
    return {};
  }
}

export const isLevelPassed = (score: number) => score >= PASS_SCORE;

export function starsFor(score: number): number {
  return score >= 10 ? 3 : score >= 9 ? 2 : score >= PASS_SCORE ? 1 : 0;
}

export function bestScore(kind: EarKind, level: number): number | null {
  const v = readStore()[`${kind}-${level}`];
  return typeof v === 'number' ? v : null;
}

export function isLevelUnlocked(kind: EarKind, level: number): boolean {
  if (level <= 1) return true;
  return (bestScore(kind, level - 1) ?? 0) >= PASS_SCORE;
}

/** Enregistre une série terminée. Renvoie si le niveau est réussi et si c'est un nouveau record. */
export function recordSeries(kind: EarKind, level: number, score: number): { passed: boolean; record: boolean; stars: number } {
  const store = readStore();
  const key = `${kind}-${level}`;
  const record = score > (store[key] ?? -1);
  if (record) {
    store[key] = score;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch { /* stockage indisponible */ }
  }
  const passed = isLevelPassed(score);
  if (passed) complete(`ear-${kind}-${level}`, 30);
  return { passed, record, stars: starsFor(score) };
}
