// Niveau 2 : Maestro « voit » Live grâce au script AbletonOSC (requêtes OSC via le côté Rust).
// Sert à valider automatiquement des exercices faits dans Live (tempo, pistes, clips, notes…).
import { pitchClass } from './theory';

const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
type V = string | number | boolean | null;

async function invoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  const core = await import('@tauri-apps/api/core');
  return core.invoke<T>(cmd, args);
}

export async function query(address: string, ...args: V[]): Promise<V[]> {
  if (!isTauri) throw new Error('Disponible uniquement dans le logiciel installé');
  return invoke<V[]>('osc_query', { address, args, timeoutMs: 800 });
}

export const oscAvailable = () => isTauri;
export const isInstalled = () => invoke<boolean>('ableton_osc_installed');
export const install = () => invoke<string>('ableton_osc_install');

/** Live répond-il ? */
export async function ping(): Promise<boolean> {
  try { await query('/live/song/get/tempo'); return true; } catch { return false; }
}

export interface LiveSnapshot {
  tempo: number;
  playing: boolean;
  metronome: boolean;
  tracks: { name: string; midi: boolean; armed: boolean; devices: string[] }[];
}

/** Photo de l'état du set (quelques requêtes ; à appeler au plus toutes les secondes). */
export async function snapshot(maxTracks = 16): Promise<LiveSnapshot> {
  const [tempo] = await query('/live/song/get/tempo');
  const [playing] = await query('/live/song/get/is_playing');
  const [metronome] = await query('/live/song/get/metronome');
  const [n] = await query('/live/song/get/num_tracks');
  const count = Math.min(Number(n) || 0, maxTracks);
  const tracks: LiveSnapshot['tracks'] = [];
  for (let t = 0; t < count; t++) {
    const name = (await query('/live/track/get/name', t))[1];
    const midi = (await query('/live/track/get/has_midi_input', t))[1];
    const armed = (await query('/live/track/get/arm', t).catch(() => [t, false]))[1];
    const devices = (await query('/live/track/get/devices/name', t).catch(() => [t])).slice(1).map(String);
    tracks.push({ name: String(name), midi: !!midi, armed: !!armed, devices });
  }
  return { tempo: Number(tempo), playing: !!playing, metronome: !!metronome, tracks };
}

/** Hauteurs de toutes les notes des clips de la vue Session (pistes MIDI, 8 premières scènes). */
export async function sessionClipPitches(snap: LiveSnapshot, maxScenes = 8): Promise<number[][]> {
  const out: number[][] = [];
  for (let t = 0; t < snap.tracks.length; t++) {
    if (!snap.tracks[t].midi) continue;
    for (let c = 0; c < maxScenes; c++) {
      const has = (await query('/live/clip_slot/get/has_clip', t, c).catch(() => [t, c, false]))[2];
      if (!has) continue;
      const res = await query('/live/clip/get/notes', t, c).catch(() => [] as V[]);
      // Réponse : track, clip, puis groupes de 5 (pitch, start, duration, velocity, mute).
      const flat = res.slice(2);
      const pitches: number[] = [];
      for (let i = 0; i + 4 < flat.length; i += 5) pitches.push(Number(flat[i]));
      out.push(pitches.filter((p) => !Number.isNaN(p)));
    }
  }
  return out;
}

export type LiveCheck =
  | { type: 'tempo'; bpm: number; tolerance?: number }
  | { type: 'playing' }
  | { type: 'metronome'; on: boolean }
  | { type: 'trackCount'; min: number }
  | { type: 'midiTrack' }
  | { type: 'armed' }
  | { type: 'device'; name: string }
  | { type: 'clipNotes'; pitches: number[]; anyOctave?: boolean };

/** Évalue une vérification. Renvoie [réussi, message d'état lisible]. */
export async function evaluate(check: LiveCheck): Promise<[boolean, string]> {
  const s = await snapshot();
  switch (check.type) {
    case 'tempo': {
      const ok = Math.abs(s.tempo - check.bpm) <= (check.tolerance ?? 0.5);
      return [ok, `Tempo actuel : ${s.tempo.toFixed(1)} BPM`];
    }
    case 'playing': return [s.playing, s.playing ? 'Lecture en cours' : 'Live est à l’arrêt'];
    case 'metronome': return [s.metronome === check.on, `Métronome ${s.metronome ? 'activé' : 'désactivé'}`];
    case 'trackCount': return [s.tracks.length >= check.min, `${s.tracks.length} piste(s) dans le set`];
    case 'midiTrack': {
      const n = s.tracks.filter((t) => t.midi).length;
      return [n > 0, `${n} piste(s) MIDI`];
    }
    case 'armed': {
      const a = s.tracks.find((t) => t.armed);
      return [!!a, a ? `Piste armée : ${a.name}` : 'Aucune piste armée'];
    }
    case 'device': {
      const hit = s.tracks.find((t) => t.devices.some((d) => d.toLowerCase().includes(check.name.toLowerCase())));
      return [!!hit, hit ? `${check.name} trouvé sur « ${hit.name} »` : `${check.name} introuvable pour l’instant`];
    }
    case 'clipNotes': {
      const clips = await sessionClipPitches(s);
      const want = check.anyOctave ? new Set(check.pitches.map(pitchClass)) : new Set(check.pitches);
      const ok = clips.some((ps) => {
        const have = new Set(check.anyOctave ? ps.map(pitchClass) : ps);
        return [...want].every((p) => have.has(p));
      });
      return [ok, `${clips.length} clip(s) MIDI examiné(s)`];
    }
  }
}

/** Tempo actuel de Live, ou null si Live ne répond pas. */
export async function getTempo(): Promise<number | null> {
  try {
    const [t] = await query('/live/song/get/tempo');
    const n = Number(t);
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch { return null; }
}

/** Règle le tempo de Live. AbletonOSC ne répond pas toujours à un « set » : on relit le tempo pour confirmer. */
export async function setTempo(bpm: number): Promise<number | null> {
  const v = Math.max(20, Math.min(300, Math.round(bpm)));
  try { await query('/live/song/set/tempo', v); } catch { /* pas de réponse attendue */ }
  return getTempo();
}
