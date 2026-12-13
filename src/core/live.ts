// Lien avec Ableton Live :
// 1. Détection : le logiciel sait si Live est ouvert (processus surveillé côté Rust).
// 2. Envoi de notes : via un port MIDI virtuel (loopMIDI) que Live écoute en entrée.
import { Emitter } from './events';

export interface LiveStatus { running: boolean; name: string | null }
export interface LiveLinkStatus { available: boolean; outputs: string[]; port: string | null; error?: string }

const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
const PORT_KEY = 'maestro.liveOutPort';

async function invoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  const core = await import('@tauri-apps/api/core');
  return core.invoke<T>(cmd, args);
}

/** Choisit le port le plus probable pour parler à Live : celui mémorisé, sinon un port loopMIDI. */
export function pickPort(outputs: string[], remembered: string | null): string | null {
  if (remembered && outputs.includes(remembered)) return remembered;
  return outputs.find((o) => /maestro/i.test(o)) ?? outputs.find((o) => /loopmidi/i.test(o)) ?? null;
}

/** Convertit une suite d'accords en messages MIDI horodatés (note on / note off). */
export function chordsToMessages(chords: number[][], bpm: number, beatsPerChord = 4, channel = 1, velocity = 90) {
  const beatMs = 60000 / bpm;
  const ch = (channel - 1) & 0x0f;
  const msgs: { at: number; bytes: number[] }[] = [];
  chords.forEach((notes, i) => {
    const start = Math.round(i * beatsPerChord * beatMs);
    const end = Math.round((i + 1) * beatsPerChord * beatMs) - 10;
    notes.forEach((n) => {
      msgs.push({ at: start, bytes: [0x90 | ch, n, velocity] });
      msgs.push({ at: end, bytes: [0x80 | ch, n, 0] });
    });
  });
  return msgs;
}

/** Notes jouées en mélodie : [{note, beat, len}] → messages horodatés. */
export function notesToMessages(notes: { note: number; beat: number; len: number; velocity?: number }[], bpm: number, channel = 1) {
  const beatMs = 60000 / bpm;
  const ch = (channel - 1) & 0x0f;
  return notes.flatMap((n) => [
    { at: Math.round(n.beat * beatMs), bytes: [0x90 | ch, n.note, n.velocity ?? 90] },
    { at: Math.max(0, Math.round((n.beat + n.len) * beatMs) - 10), bytes: [0x80 | ch, n.note, 0] },
  ]);
}

class LiveService {
  status: LiveStatus = { running: false, name: null };
  link: LiveLinkStatus = { available: isTauri, outputs: [], port: null };
  readonly statusChanged = new Emitter<LiveStatus>();
  readonly linkChanged = new Emitter<LiveLinkStatus>();
  private started = false;

  async start() {
    if (this.started || !isTauri) return;
    this.started = true;
    const { listen } = await import('@tauri-apps/api/event');
    await listen<LiveStatus>('live-status', (e) => this.setStatus(e.payload));
    this.setStatus(await invoke<LiveStatus>('live_status'));
    await this.refreshOutputs();
    // Les ports virtuels apparaissent quand loopMIDI démarre : on rafraîchit régulièrement.
    setInterval(() => { if (!this.link.port) this.refreshOutputs(); }, 5000);
  }

  private setStatus(s: LiveStatus) { this.status = s; this.statusChanged.emit(s); }
  private setLink(l: LiveLinkStatus) { this.link = l; this.linkChanged.emit(l); }

  async refreshOutputs() {
    if (!isTauri) return;
    try {
      const outputs = await invoke<string[]>('midi_list_outputs');
      const wanted = pickPort(outputs, localStorage.getItem(PORT_KEY));
      let port: string | null = null;
      if (wanted) port = await invoke<string>('midi_out_connect', { name: wanted });
      this.setLink({ available: true, outputs, port });
    } catch (e) {
      this.setLink({ ...this.link, error: String(e) });
    }
  }

  async choosePort(name: string) {
    localStorage.setItem(PORT_KEY, name);
    try {
      const port = await invoke<string>('midi_out_connect', { name });
      this.setLink({ ...this.link, port, error: undefined });
    } catch (e) {
      this.setLink({ ...this.link, port: null, error: String(e) });
    }
  }

  get ready() { return !!this.link.port; }

  /** Envoie une suite de messages horodatés (lecture gérée côté Rust pour un timing précis). */
  async play(messages: { at: number; bytes: number[] }[]) {
    if (!this.ready) throw new Error('Maestro n’est pas encore relié à Live (voir Réglages > Connexion à Live).');
    await invoke('midi_play', { messages });
  }

  async sendChords(chords: number[][], bpm = 100, beatsPerChord = 4) {
    return this.play(chordsToMessages(chords, bpm, beatsPerChord));
  }

  async stop() { if (isTauri && this.ready) await invoke('midi_stop'); }
}

export const live = new LiveService();
