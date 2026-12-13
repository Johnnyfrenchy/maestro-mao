import { describe, expect, it } from 'vitest';
import { chordsToMessages, pickPort } from './live';

describe('lien avec Live', () => {
  it('choisit le port loopMIDI ou celui mémorisé', () => {
    expect(pickPort(['Launchkey 37 MK4 MIDI', 'Maestro vers Live'], null)).toBe('Maestro vers Live');
    expect(pickPort(['loopMIDI Port', 'X'], null)).toBe('loopMIDI Port');
    expect(pickPort(['A', 'B'], 'B')).toBe('B');
    expect(pickPort(['A'], null)).toBeNull();
  });
  it('convertit des accords en messages horodatés', () => {
    const m = chordsToMessages([[60, 64], [62]], 120, 2); // 1 temps = 500 ms
    expect(m.filter((x) => x.bytes[0] === 0x90).map((x) => [x.at, x.bytes[1]])).toEqual([[0, 60], [0, 64], [1000, 62]]);
    expect(m.find((x) => x.bytes[0] === 0x80 && x.bytes[1] === 62)?.at).toBe(1990);
  });
});
