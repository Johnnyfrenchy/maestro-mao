// Batterie : correspondance pads du Launchkey (mode Drum) / touches → sons, et petit kit synthétisé (Tone.js).
// Les pads du Launchkey en mode Drum envoient les notes 36 à 51 sur le canal 10, comme un Drum Rack de Live (C1 = 36 = kick).
import * as Tone from 'tone';

export const DRUM = { kick: 36, rim: 37, snare: 38, clap: 39, closedHat: 42, lowTom: 45, openHat: 46, midTom: 47, highTom: 48, crash: 49 } as const;

/** Noms courts (affichés dans la marge de l'autoroute et sur les pads). */
export const DRUM_NAMES: Record<number, string> = {
  36: 'Kick', 37: 'Rim', 38: 'Caisse cl.', 39: 'Clap', 40: 'Caisse 2', 41: 'Tom grave', 42: 'Charley', 43: 'Tom grave 2',
  44: 'Charley pied', 45: 'Tom bas', 46: 'Ch. ouvert', 47: 'Tom médium', 48: 'Tom aigu', 49: 'Crash', 50: 'Tom aigu 2', 51: 'Ride',
};

/** Disposition des 16 pads en mode Drum (2 rangées de 8, rangée du haut en premier), comme les deux moitiés d'un Drum Rack. */
export const PAD_ROWS: number[][] = [
  [40, 41, 42, 43, 48, 49, 50, 51],
  [36, 37, 38, 39, 44, 45, 46, 47],
];

/** Sans pads : les touches blanches Do → Do aigu (Q S D F G H J K au clavier d'ordinateur) jouent les 8 sons principaux. */
export const KEY_DRUMS: { key: string; drum: number }[] = [
  { key: 'Q', drum: DRUM.kick }, { key: 'S', drum: DRUM.snare }, { key: 'D', drum: DRUM.closedHat }, { key: 'F', drum: DRUM.openHat },
  { key: 'G', drum: DRUM.clap }, { key: 'H', drum: DRUM.lowTom }, { key: 'J', drum: DRUM.highTom }, { key: 'K', drum: DRUM.crash },
];
const WHITE = [0, 2, 4, 5, 7, 9, 11];

/** Son de batterie visé par une note reçue, ou null. Canal 10 = pads ; sinon touches blanches (classe de hauteur, Do aigu = crash). */
export function drumNoteOf(ev: { note: number; channel: number }): number | null {
  if (ev.channel === 10) return ev.note >= 36 && ev.note <= 51 ? ev.note : null;
  if (ev.note % 12 === 0 && ev.note >= 72) return DRUM.crash;
  const idx = WHITE.indexOf(ev.note % 12);
  return idx >= 0 ? KEY_DRUMS[idx].drum : null;
}

/** Touche d'ordinateur qui joue ce son (pour l'étiquette), si elle existe. */
export function keyForDrum(drum: number): string | undefined {
  return KEY_DRUMS.find((k) => k.drum === drum)?.key;
}

// ---- Kit synthétisé ----
let kit: {
  kick: Tone.MembraneSynth; tom: Tone.MembraneSynth;
  snare: Tone.NoiseSynth; snareBody: Tone.MembraneSynth; clap: Tone.NoiseSynth; hat: Tone.NoiseSynth; crash: Tone.NoiseSynth;
} | null = null;

function getKit() {
  if (kit) return kit;
  const out = new Tone.Gain(0.9).toDestination();
  const hp = (f: number) => new Tone.Filter(f, 'highpass').connect(out);
  const bp = (f: number) => new Tone.Filter({ frequency: f, type: 'bandpass', Q: 1.2 }).connect(out);
  kit = {
    kick: new Tone.MembraneSynth({ pitchDecay: 0.045, octaves: 6, envelope: { attack: 0.001, decay: 0.42, sustain: 0, release: 0.05 } }).connect(out),
    tom: new Tone.MembraneSynth({ pitchDecay: 0.08, octaves: 2.5, envelope: { attack: 0.001, decay: 0.5, sustain: 0, release: 0.1 } }).connect(out),
    snare: new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.001, decay: 0.17, sustain: 0 } }).connect(hp(1200)),
    snareBody: new Tone.MembraneSynth({ pitchDecay: 0.02, octaves: 2, envelope: { attack: 0.001, decay: 0.1, sustain: 0 } }).connect(out),
    clap: new Tone.NoiseSynth({ noise: { type: 'pink' }, envelope: { attack: 0.002, decay: 0.14, sustain: 0 } }).connect(bp(1400)),
    hat: new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.001, decay: 0.05, sustain: 0 } }).connect(hp(7500)),
    crash: new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.002, decay: 1.4, sustain: 0 } }).connect(hp(4500)),
  };
  kit.snareBody.volume.value = -8;
  kit.tom.volume.value = -2;
  kit.hat.volume.value = -6;
  kit.crash.volume.value = -8;
  return kit;
}

const TOM_PITCH: Record<number, string> = { 41: 'E1', 43: 'G1', 45: 'A1', 47: 'C2', 48: 'E2', 50: 'G2' };

/** Joue un son de batterie tout de suite. */
export function drumHit(drum: number, velocity = 100) {
  if (Tone.getContext().state !== 'running') return;
  const k = getKit();
  const v = Math.max(0.15, Math.min(1, velocity / 127));
  const t = Tone.immediate() + 0.001;
  const hat = (decay: number) => { k.hat.envelope.decay = decay; k.hat.triggerAttackRelease(decay, t, v); };
  try {
    switch (drum) {
      case 36: k.kick.triggerAttackRelease('C1', 0.3, t, v); break;
      case 37: k.snareBody.triggerAttackRelease('A3', 0.04, t, v); break;
      case 38: case 40: k.snare.triggerAttackRelease(0.15, t, v); k.snareBody.triggerAttackRelease('G2', 0.08, t, v); break;
      case 39: k.clap.triggerAttackRelease(0.12, t, v); break;
      case 42: case 44: hat(0.05); break;
      case 46: hat(0.32); break;
      case 49: case 51: k.crash.triggerAttackRelease(1.2, t, v * (drum === 51 ? 0.5 : 1)); break;
      default: if (TOM_PITCH[drum]) k.tom.triggerAttackRelease(TOM_PITCH[drum], 0.4, t, v);
    }
  } catch { /* deux coups au même instant : on ignore le second */ }
}
