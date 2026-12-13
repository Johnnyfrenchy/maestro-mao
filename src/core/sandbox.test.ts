import { describe, expect, it } from 'vitest';
import { chordOnNote, lockNote } from './sandbox';
import { NOTE_NAMES_FR, scaleById } from './theory';

const minor = scaleById('minor').intervals;
const major = scaleById('major').intervals;

describe('verrouillage de gamme', () => {
  it('laisse passer les notes de la gamme', () => expect(lockNote(60, 9, minor, 'ignore')).toBe(60));
  it('ignore ou corrige les fausses notes', () => {
    expect(lockNote(61, 9, minor, 'ignore')).toBeNull(); // Do# en La mineur
    expect(lockNote(61, 9, minor, 'snap')).toBe(60);
    expect(lockNote(66, 0, major, 'snap')).toBe(65); // Fa# → Fa (égalité, vers le bas)
    expect(lockNote(61, 9, minor, 'off')).toBe(61);
  });
  it('toujours dans la gamme en mode correction', () => {
    for (let t = 0; t < 12; t++) for (let n = 48; n < 72; n++) {
      const out = lockNote(n, t, minor, 'snap')!;
      expect(minor.map((i) => (t + i) % 12)).toContain(out % 12);
      expect(Math.abs(out - n)).toBeLessThanOrEqual(1);
    }
  });
});

describe('accords à une touche', () => {
  it('Do majeur : I, ii, V7, vii°', () => {
    expect(chordOnNote(60, 0, major, 3, NOTE_NAMES_FR)).toMatchObject({ notes: [60, 64, 67], name: 'Do', roman: 'I' });
    expect(chordOnNote(62, 0, major, 3, NOTE_NAMES_FR)).toMatchObject({ name: 'Rém', roman: 'ii' });
    expect(chordOnNote(67, 0, major, 4, NOTE_NAMES_FR)).toMatchObject({ notes: [67, 71, 74, 77], name: 'Sol7', roman: 'V7' });
    expect(chordOnNote(71, 0, major, 3, NOTE_NAMES_FR)).toMatchObject({ name: 'Si°', roman: 'vii°' });
    expect(chordOnNote(71, 0, major, 4, NOTE_NAMES_FR)).toMatchObject({ roman: 'viiø7' });
  });
  it('La mineur : i, ♭VI en septième', () => {
    expect(chordOnNote(57, 9, minor, 3, NOTE_NAMES_FR)!.name).toBe('Lam');
    expect(chordOnNote(65, 9, minor, 4, NOTE_NAMES_FR)).toMatchObject({ name: 'Famaj7', roman: 'VImaj7' });
  });
  it('note hors gamme : pas d’accord', () => expect(chordOnNote(61, 0, major, 3, NOTE_NAMES_FR)).toBeNull());
});
