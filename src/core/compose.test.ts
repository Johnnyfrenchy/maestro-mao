import { describe, expect, it } from 'vitest';
import { STYLES, generateMelody, generateProgression, makeProgression, mulberry32, parseRoman, renderEvents, resolveChord, substitutions, toMidiFile, voiceChords } from './compose';
import { scaleById } from './theory';

const pcs = (roman: string, tonic: number, mode: 'major' | 'minor' | 'dorian' | 'mixolydian') => resolveChord(roman, tonic, mode).pcs;

describe('chiffres romains', () => {
  it('Do majeur', () => {
    expect(pcs('I', 0, 'major')).toEqual([0, 4, 7]);
    expect(pcs('vi', 0, 'major')).toEqual([9, 0, 4]);
    expect(pcs('♭VII', 0, 'major')).toEqual([10, 2, 5]);
    expect(pcs('bVII', 0, 'major')).toEqual([10, 2, 5]);
    expect(pcs('V7', 0, 'major')).toEqual([7, 11, 2, 5]);
    expect(resolveChord('Imaj7', 0, 'major').name).toBe('Cmaj7');
    expect(resolveChord('vii°', 0, 'major').quality).toBe('dim');
  });
  it('La mineur', () => {
    expect(pcs('i', 9, 'minor')).toEqual([9, 0, 4]);
    expect(pcs('VI', 9, 'minor')).toEqual([5, 9, 0]);
    expect(pcs('VII', 9, 'minor')).toEqual([7, 11, 2]);
    expect(pcs('♭VI', 9, 'minor')).toEqual(pcs('VI', 9, 'minor'));
  });
  it('rejette le charabia', () => expect(() => parseRoman('IX')).toThrow());
});

describe('voicings', () => {
  it('conduite des voix serrée', () => {
    for (const romans of [['I', 'vi', 'IV', 'V'], ['i', 'VI', 'III', 'VII'], ['ii7', 'V7', 'Imaj7', 'vi7']]) {
      const ch = voiceChords(romans, 0, 'major');
      ch.forEach((c) => c.notes.forEach((n) => { expect(n).toBeGreaterThanOrEqual(48); expect(n).toBeLessThanOrEqual(79); }));
      let tot = 0;
      for (let i = 1; i < ch.length; i++) tot += ch[i].notes.reduce((s, n, k) => s + Math.abs(n - ch[i - 1].notes[k]), 0) / ch[i].notes.length;
      expect(tot / (ch.length - 1)).toBeLessThan(3.5);
    }
  });
  it('basse deux octaves sous la fondamentale', () => {
    const [c] = voiceChords(['V'], 0, 'major');
    expect(c.bass % 12).toBe(7);
    expect(c.bass).toBeLessThan(48);
  });
});

describe('génération', () => {
  it('reproductible et complet pour chaque style', () => {
    for (const st of STYLES) {
      for (const bars of [4, 8] as const) {
        const a = generateProgression(st, 2, st.defaultMode, bars, 42);
        const b = generateProgression(st, 2, st.defaultMode, bars, 42);
        expect(a.romans).toEqual(b.romans);
        expect(a.chords).toHaveLength(bars);
        expect(st.bpm[0]).toBeLessThanOrEqual(st.bpm[1]);
        expect(renderEvents(a, st).some((e) => e.track === 'bass')).toBe(true);
      }
    }
  });
  it('respecte les accords verrouillés', () => {
    const p = generateProgression(STYLES[0], 0, 'minor', 4, 7, [null, 'iv', null, null]);
    expect(p.romans[1]).toBe('iv');
  });
  it('mélodie dans la gamme et la tessiture', () => {
    for (const st of STYLES) for (let seed = 1; seed <= 20; seed++) {
      const tonic = seed % 12;
      const prog = generateProgression(st, tonic, st.defaultMode, 8, seed);
      const scale = new Set(scaleById(st.defaultMode).intervals.map((i) => (tonic + i) % 12));
      const mel = generateMelody(prog, st, seed);
      mel.forEach((e) => {
        expect(scale.has(e.note % 12)).toBe(true);
        expect(e.note).toBeGreaterThanOrEqual(60);
        expect(e.note).toBeLessThanOrEqual(84);
        expect(e.len).toBeGreaterThan(0);
      });
    }
  });
  it('substitutions : 3 à 5, toutes lisibles', () => {
    for (const r of ['I', 'vi', 'IV', 'V7', 'i', 'iv', 'ii7', 'Imaj7', '♭VII', 'III']) {
      const subs = substitutions(r, { tonic: 0, mode: r === 'i' || r === 'iv' || r === 'III' ? 'minor' : 'major' });
      expect(subs.length).toBeGreaterThanOrEqual(3);
      expect(subs.length).toBeLessThanOrEqual(5);
      subs.forEach((s) => { expect(() => resolveChord(s.roman, 0, 'major')).not.toThrow(); expect(s.why.length).toBeGreaterThan(5); });
    }
  });
  it('rng déterministe', () => expect(mulberry32(1)()).toBe(mulberry32(1)()));
});

describe('MIDI', () => {
  function parse(bytes: Uint8Array) {
    const dv = new DataView(bytes.buffer);
    const str = (o: number, n: number) => String.fromCharCode(...bytes.slice(o, o + n));
    expect(str(0, 4)).toBe('MThd');
    const out = { format: dv.getUint16(8), tracks: dv.getUint16(10), division: dv.getUint16(12), ends: [] as number[], names: [] as string[], tempo: 0 };
    let o = 14;
    for (let t = 0; t < out.tracks; t++) {
      expect(str(o, 4)).toBe('MTrk');
      const len = dv.getUint32(o + 4);
      let p = o + 8, tick = 0, running = 0;
      const end = p + len;
      while (p < end) {
        let d = 0; let b;
        do { b = bytes[p++]; d = (d << 7) | (b & 0x7f); } while (b & 0x80);
        tick += d;
        let st = bytes[p];
        if (st === 0xff) {
          const type = bytes[p + 1]; const l = bytes[p + 2];
          if (type === 3) out.names.push(new TextDecoder().decode(bytes.slice(p + 3, p + 3 + l)));
          if (type === 0x51) out.tempo = (bytes[p + 3] << 16) | (bytes[p + 4] << 8) | bytes[p + 5];
          p += 3 + l;
        } else { if (st & 0x80) { running = st; p++; } else st = running; p += (st & 0xf0) === 0xc0 || (st & 0xf0) === 0xd0 ? 1 : 2; }
      }
      out.ends.push(tick);
      o = end;
    }
    expect(o).toBe(bytes.length);
    return out;
  }
  it('en-tête, pistes, tempo, durée', () => {
    const st = STYLES[1];
    const prog = generateProgression(st, 0, 'minor', 4, 3);
    const ev = renderEvents(prog, st, generateMelody(prog, st, 3));
    const m = parse(toMidiFile(ev, 120));
    expect(m.format).toBe(1);
    expect(m.tracks).toBe(3);
    expect(m.division).toBe(480);
    expect(m.names).toEqual(['Accords', 'Basse', 'Mélodie']);
    expect(m.tempo).toBe(500000);
    expect(Math.max(...m.ends)).toBeGreaterThanOrEqual(4 * 4 * 480 - 480);
    expect(Math.max(...m.ends)).toBeLessThanOrEqual(4 * 4 * 480 + 480);
  });
  it('makeProgression', () => expect(makeProgression(['I'], 0, 'major').chords[0].name).toBe('C'));
});

import { voiceChords as vc2 } from './compose';
describe('lecture des chiffres romains selon la grille', () => {
  const names = (romans: string[], mode: any) => vc2(romans, 0, mode).map((c) => c.name);
  it('une grille en I se lit en majeur, même en dorien', () => {
    expect(names(['ii7', 'V7', 'Imaj7', 'vi7'], 'dorian')).toEqual(['Dm7', 'G7', 'Cmaj7', 'Am7']);
  });
  it('une grille en i se lit en mineur naturel', () => {
    expect(names(['i', 'VI', 'III', 'VII'], 'dorian')).toEqual(['Cm', 'A♭', 'E♭', 'B♭']);
  });
  it('dorien : IV majeur', () => {
    expect(names(['i7', 'IV7'], 'dorian')).toEqual(['Cm7', 'F7']);
  });
});
