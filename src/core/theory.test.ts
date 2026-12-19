import { describe, expect, it } from 'vitest';
import { chordNotes, diatonicTriad, identifyChord, midiToName, scaleNotes, samePitchClasses } from './theory';
import { decodeMidi, isPlayablePort } from './midi';

describe('théorie', () => {
  it('nomme les notes', () => {
    expect(midiToName(60)).toBe('C3');
    expect(midiToName(60, 'fr')).toBe('Do3');
    expect(midiToName(36, 'en')).toBe('C1');
    expect(midiToName(61, 'fr')).toBe('Do#3');
  });
  it('construit gammes et accords', () => {
    expect(scaleNotes(60, 'major')).toEqual([60, 62, 64, 65, 67, 69, 71, 72]);
    expect(chordNotes(57, 'min')).toEqual([57, 60, 64]);
    expect(chordNotes(60, 'maj', 1)).toEqual([64, 67, 72]);
    expect(diatonicTriad(60, 'major', 4)).toEqual([67, 71, 74]);
  });
  it('reconnaît un accord dans n\'importe quel renversement', () => {
    const r = identifyChord([64, 67, 72]);
    expect(r?.rootPc).toBe(0);
    expect(r?.chord.id).toBe('maj');
    expect(identifyChord([57, 60, 64, 69])?.chord.id).toBe('min');
    expect(samePitchClasses([48, 64, 67], [60, 64, 67])).toBe(true);
  });
});

describe('MIDI', () => {
  it('décode note on/off et CC', () => {
    expect(decodeMidi([0x90, 60, 100], 'x')).toMatchObject({ type: 'noteon', note: 60, velocity: 100, channel: 1 });
    expect(decodeMidi([0x90, 60, 0], 'x')?.type).toBe('noteoff');
    expect(decodeMidi([0xb0, 21, 64], 'x')).toMatchObject({ type: 'cc', controller: 21, value: 64 });
  });
  it('ignore le port DAW du Launchkey', () => {
    expect(isPlayablePort('Launchkey 37 MK4 MIDI')).toBe(true);
    expect(isPlayablePort('Launchkey 37 MK4 DAW')).toBe(false);
    expect(isPlayablePort('MIDIIN2 (Launchkey 37 MK4)')).toBe(false);
    expect(isPlayablePort('Maestro vers Live')).toBe(false);
    expect(isPlayablePort('loopMIDI Port')).toBe(false);
  });
});
