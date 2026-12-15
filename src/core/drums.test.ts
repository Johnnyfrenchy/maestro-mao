import { describe, expect, it, vi } from 'vitest';
vi.mock('tone', () => ({}));
import { DRUM, DRUM_NAMES, PAD_ROWS, drumNoteOf, keyForDrum } from './drums';
import { DRUM_GROOVES } from '../content/keyboard/drumGrooves';

describe('batterie', () => {
  it('les pads (canal 10) gardent leur note de Drum Rack', () => {
    expect(drumNoteOf({ note: 36, channel: 10 })).toBe(DRUM.kick);
    expect(drumNoteOf({ note: 46, channel: 10 })).toBe(DRUM.openHat);
    expect(drumNoteOf({ note: 60, channel: 10 })).toBeNull();
  });
  it('sans pads, les touches blanches jouent les sons principaux', () => {
    expect(drumNoteOf({ note: 60, channel: 1 })).toBe(DRUM.kick);
    expect(drumNoteOf({ note: 62, channel: 1 })).toBe(DRUM.snare);
    expect(drumNoteOf({ note: 48, channel: 1 })).toBe(DRUM.kick);
    expect(drumNoteOf({ note: 72, channel: 1 })).toBe(DRUM.crash);
    expect(drumNoteOf({ note: 61, channel: 1 })).toBeNull();
    expect(keyForDrum(DRUM.kick)).toBe('Q');
  });
  it('16 pads nommés', () => {
    const all = PAD_ROWS.flat();
    expect(new Set(all).size).toBe(16);
    for (const p of all) expect(DRUM_NAMES[p]).toBeTruthy();
  });
  it('les exercices de batterie sont jouables', () => {
    for (const g of DRUM_GROOVES) {
      expect(g.drums).toBe(true);
      for (const n of g.notes) {
        expect(PAD_ROWS.flat()).toContain(n.note);
        expect(n.beat).toBeGreaterThanOrEqual(0);
        expect(n.beat).toBeLessThan(g.bars * 4);
      }
      // Les sons principaux doivent être jouables aussi au clavier d'ordinateur.
      for (const note of new Set(g.notes.map((n) => n.note))) expect(keyForDrum(note), `${g.id} ${note}`).toBeTruthy();
    }
  });
});
