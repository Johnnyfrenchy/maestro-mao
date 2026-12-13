import { describe, expect, it, vi, beforeAll } from 'vitest';

// Faux Live : répond comme AbletonOSC (song → valeur ; track → [index, valeur]).
const LIVE: Record<string, (args: unknown[]) => unknown[]> = {
  '/live/song/get/tempo': () => [110],
  '/live/song/get/is_playing': () => [true],
  '/live/song/get/metronome': () => [false],
  '/live/song/get/num_tracks': () => [2],
  '/live/track/get/name': ([t]) => [t, t === 0 ? 'Drums' : 'Accords'],
  '/live/track/get/has_midi_input': ([t]) => [t, true],
  '/live/track/get/arm': ([t]) => [t, t === 1],
  '/live/track/get/devices/name': ([t]) => (t === 1 ? [t, 'Arpeggiator', 'Grand Piano'] : [t, '909 Core Kit']),
  '/live/clip_slot/get/has_clip': ([t, c]) => [t, c, t === 1 && c === 0],
  '/live/clip/get/notes': ([t, c]) => [t, c, 57, 0, 1, 100, 0, 60, 0, 1, 100, 0, 64, 0, 1, 100, 0],
};

vi.mock('@tauri-apps/api/core', () => ({
  invoke: async (_cmd: string, { address, args }: { address: string; args: unknown[] }) => {
    const f = LIVE[address];
    if (!f) throw new Error('timeout');
    return f(args);
  },
}));

let api: typeof import('./liveApi');
beforeAll(async () => {
  (globalThis as any).window = { __TAURI_INTERNALS__: {} };
  api = await import('./liveApi');
});

describe('liveApi', () => {
  it('lit une photo du set', async () => {
    const s = await api.snapshot();
    expect(s.tempo).toBe(110);
    expect(s.tracks.map((t) => t.name)).toEqual(['Drums', 'Accords']);
    expect(s.tracks[1].devices).toContain('Arpeggiator');
  });
  it('évalue les vérifications', async () => {
    expect((await api.evaluate({ type: 'tempo', bpm: 110 }))[0]).toBe(true);
    expect((await api.evaluate({ type: 'tempo', bpm: 120 }))[0]).toBe(false);
    expect((await api.evaluate({ type: 'metronome', on: true }))[0]).toBe(false);
    expect((await api.evaluate({ type: 'armed' }))[1]).toContain('Accords');
    expect((await api.evaluate({ type: 'device', name: 'arpeggiator' }))[0]).toBe(true);
    expect((await api.evaluate({ type: 'device', name: 'Auto Filter' }))[0]).toBe(false);
  });
  it('retrouve les notes des clips (La mineur, toutes octaves)', async () => {
    expect((await api.evaluate({ type: 'clipNotes', pitches: [69, 72, 76], anyOctave: true }))[0]).toBe(true);
    expect((await api.evaluate({ type: 'clipNotes', pitches: [62], anyOctave: true }))[0]).toBe(false);
  });
});
