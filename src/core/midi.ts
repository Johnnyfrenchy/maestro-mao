// Service MIDI unifié.
// - Dans le logiciel (Tauri) : MIDI natif côté Rust (midir), reçu via des événements Tauri.
// - Dans un navigateur (dev) : Web MIDI API en secours.
import { Emitter } from './events';

export interface MidiNoteEvent { type: 'noteon' | 'noteoff'; note: number; velocity: number; channel: number; device: string }
export interface MidiCcEvent { type: 'cc'; controller: number; value: number; channel: number; device: string }
export type MidiEvent = MidiNoteEvent | MidiCcEvent;
export interface MidiStatus { backend: 'tauri' | 'webmidi' | 'none'; inputs: string[]; connected: string[]; error?: string }

const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

/** Décode un message MIDI brut [status, data1, data2]. Exporté pour les tests. */
export function decodeMidi(bytes: number[], device: string): MidiEvent | null {
  const [status, d1 = 0, d2 = 0] = bytes;
  const kind = status & 0xf0;
  const channel = (status & 0x0f) + 1;
  if (kind === 0x90 && d2 > 0) return { type: 'noteon', note: d1, velocity: d2, channel, device };
  if (kind === 0x80 || (kind === 0x90 && d2 === 0)) return { type: 'noteoff', note: d1, velocity: d2, channel, device };
  if (kind === 0xb0) return { type: 'cc', controller: d1, value: d2, channel, device };
  return null;
}

/**
 * Le Launchkey MK4 expose deux ports : « MIDI » (touches) et « DAW » (réservé à Live).
 * Sous Windows, le port DAW apparaît souvent sous le nom « MIDIIN2 (…) ». On l'ignore.
 */
export function isPlayablePort(name: string): boolean {
  // On ignore aussi les ports virtuels (loopMIDI) : Maestro y envoie ses notes vers Live, il ne doit pas s'écouter lui-même.
  return !/DAW/i.test(name) && !/^MIDIIN\d/i.test(name) && !/loopmidi|maestro/i.test(name);
}

class MidiService {
  readonly events = new Emitter<MidiEvent>();
  readonly statusChanged = new Emitter<MidiStatus>();
  /** Notes actuellement enfoncées (toutes sources confondues : MIDI + clavier à l'écran). */
  readonly held = new Map<number, number>();
  readonly heldChanged = new Emitter<number[]>();
  status: MidiStatus = { backend: 'none', inputs: [], connected: [] };
  private started = false;

  async start() {
    if (this.started) return;
    this.started = true;
    try {
      if (isTauri) await this.startTauri();
      else await this.startWebMidi();
    } catch (e) {
      this.setStatus({ ...this.status, error: String(e) });
    }
  }

  /** Injecte une note (clavier à l'écran ou clavier d'ordinateur) comme si elle venait du MIDI. */
  inject(type: 'noteon' | 'noteoff', note: number, velocity = 90) {
    this.handle({ type, note, velocity, channel: 1, device: 'écran' });
  }

  /** Injecte un coup de pad (grille à l'écran) sur le canal 10, comme un pad du Launchkey en mode Drum. */
  injectPad(type: 'noteon' | 'noteoff', note: number, velocity = 100) {
    this.handle({ type, note, velocity, channel: 10, device: 'écran' });
  }

  heldNotes(): number[] {
    return [...this.held.keys()].sort((a, b) => a - b);
  }

  /** Appelé avant tout le reste : le son part avant que l'interface ne réagisse. */
  soundHook: ((ev: MidiEvent) => void) | null = null;

  private handle(ev: MidiEvent) {
    this.soundHook?.(ev);
    if (ev.type === 'noteon') this.held.set(ev.note, ev.velocity);
    if (ev.type === 'noteoff') this.held.delete(ev.note);
    this.events.emit(ev);
    if (ev.type !== 'cc') this.heldChanged.emit(this.heldNotes());
  }

  private setStatus(s: MidiStatus) {
    this.status = s;
    this.statusChanged.emit(s);
  }

  private async startTauri() {
    const { invoke } = await import('@tauri-apps/api/core');
    const { listen } = await import('@tauri-apps/api/event');
    await listen<{ device: string; bytes: number[] }>('midi-message', (e) => {
      const ev = decodeMidi(e.payload.bytes, e.payload.device);
      if (ev) this.handle(ev);
    });
    await listen<string[]>('midi-devices', (e) => this.refreshTauri(invoke, e.payload));
    const inputs = await invoke<string[]>('midi_list_inputs');
    await this.refreshTauri(invoke, inputs);
  }

  private async refreshTauri(invoke: <T>(cmd: string, args?: Record<string, unknown>) => Promise<T>, inputs: string[]) {
    const wanted = inputs.filter(isPlayablePort);
    const connected = await invoke<string[]>('midi_connect', { names: wanted });
    this.setStatus({ backend: 'tauri', inputs, connected });
  }

  private async startWebMidi() {
    if (!navigator.requestMIDIAccess) {
      this.setStatus({ backend: 'none', inputs: [], connected: [], error: 'MIDI indisponible dans ce navigateur' });
      return;
    }
    const access = await navigator.requestMIDIAccess();
    const bind = () => {
      const inputs: string[] = [];
      const connected: string[] = [];
      access.inputs.forEach((input) => {
        const name = input.name ?? 'MIDI';
        inputs.push(name);
        if (isPlayablePort(name)) {
          input.onmidimessage = (m) => {
            const ev = decodeMidi(Array.from(m.data ?? []), name);
            if (ev) this.handle(ev);
          };
          connected.push(name);
        } else input.onmidimessage = null;
      });
      this.setStatus({ backend: 'webmidi', inputs, connected });
    };
    access.onstatechange = bind;
    bind();
  }
}

export const midi = new MidiService();
