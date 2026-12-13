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
    expect(pcs('♭VI', 9, 'minor')).toEqual([5, 9, 0]);
    expect(pcs('♭VII', 9, 'minor')).toEqual([7, 11, 2]);
  });
  it('accords enrichis et basses', () => {
    expect(resolveChord('Iadd9', 0, 'major').name).toBe('Cadd9');
    expect(resolveChord('i9', 0, 'dorian').name).toBe('Cm9');
    expect(resolveChord('IVmaj7/I', 0, 'major').name).toBe('Fmaj7/C');
    expect(resolveChord('V/VII', 0, 'major').bassPc).toBe(11);
    expect(resolveChord('I5', 4, 'mixolydian').pcs).toEqual([4, 11]);
  });
  it('rejette le charabia', () => expect(() => parseRoman('IX')).toThrow());
});

describe('voicings', () => {
  it('conduite des voix serrée', () => {
    for (const romans of [['I', 'vi', 'IV', 'V'], ['i', '♭VI', '♭III', '♭VII'], ['ii7', 'V7', 'Imaj7', 'vi7']]) {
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
    for (const r of ['I', 'vi', 'IV', 'V7', 'i', 'iv', 'ii7', 'Imaj7', '♭VII', '♭III', '♭VI', 'i9', 'IVadd9/I']) {
      const subs = substitutions(r, { tonic: 0, mode: r.startsWith('i') || r.startsWith('♭') ? 'minor' : 'major' });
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

import { MODES, inMode, spellPc, usesFlats, voiceChords as vc2 } from './compose';
describe('les grilles respectent le mode choisi', () => {
  it('toutes les notes de chaque grille, pour chaque style, mode et tonique, sont dans le mode (sauf emprunts déclarés)', () => {
    for (const st of STYLES) {
      for (const mode of st.modes) {
        for (const tpl of st.templates[mode]!) {
          for (let tonic = 0; tonic < 12; tonic++) {
            for (const r of tpl) {
              if (st.borrowed?.includes(r)) continue;
              expect(inMode(r, tonic, mode), `${st.id} ${mode} ${tonic} ${r}`).toBe(true);
            }
          }
        }
      }
    }
  });
  it('chaque style a au moins 2 grilles de 4 accords, sans accord répété aux mesures 1 et 2', () => {
    for (const st of STYLES) {
      const all = st.modes.flatMap((m) => st.templates[m]!);
      expect(all.length).toBeGreaterThanOrEqual(2);
      all.forEach((t) => { expect(t).toHaveLength(4); expect(t[0]).not.toBe(t[1]); });
      expect(st.modes).toContain(st.defaultMode);
      st.modes.forEach((m) => expect(MODES.some((x) => x.id === m)).toBe(true));
    }
  });
  it('la progression générée suit le mode demandé', () => {
    for (const st of STYLES) for (const mode of st.modes) for (let seed = 1; seed <= 15; seed++) {
      const p = generateProgression(st, seed % 12, mode, 8, seed);
      p.romans.forEach((r) => expect(st.templates[mode]!.some((t) => t.includes(r))).toBe(true));
    }
  });
  it('Do dorien en glitch-hop : plus de La♭m7, que des accords de Do dorien', () => {
    const st = STYLES.find((s) => s.id === 'glitch')!;
    for (let seed = 1; seed <= 30; seed++) {
      const names = generateProgression(st, 0, 'dorian', 4, seed).chords.map((c) => c.name);
      expect(names).not.toContain('A♭m7');
    }
    expect(vc2(['i7', 'IV7', '♭III', 'v7'], 0, 'dorian').map((c) => c.name)).toEqual(['Cm7', 'F7', 'E♭', 'Gm7']);
  });
  it('orthographe : bémols en Do/Fa/Si♭…, dièses en Sol/Ré/La…', () => {
    expect(usesFlats(0, 'dorian')).toBe(true); // Do dorien = armure de Si♭
    expect(usesFlats(7, 'major')).toBe(false);
    expect(usesFlats(9, 'minor')).toBe(true); // La mineur noté en bémols (♭VI = Fa, ♭VII = Sol : pas d'altération)
    expect(spellPc(3, 0, 'dorian', 'fr')).toBe('Mi♭');
    expect(spellPc(6, 2, 'major', 'fr')).toBe('Fa♯');
  });
});
