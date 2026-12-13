// Clavier de piano interactif. Affiche les notes enfoncées (MIDI ou souris) et des notes cibles.
import { useHeldNotes } from '../core/hooks';
import { midi } from '../core/midi';
import { ensureAudio } from '../core/audio';
import { isBlackKey, midiToName, pitchClass } from '../core/theory';
import { getState } from '../core/storage';
import './piano.css';

export interface PianoProps {
  low?: number;             // première note (défaut C3 = 48)
  high?: number;            // dernière note (défaut C5 = 72)
  targets?: number[];       // notes à jouer (surlignées)
  targetPcs?: boolean;      // surligner les cibles dans toutes les octaves
  labels?: 'none' | 'c' | 'all' | 'targets';
  /** Couleur des cibles : 'hint' (contour) ou 'solid'. */
  targetStyle?: 'hint' | 'solid';
  /** Nommer les touches noires en bémols (selon la tonalité). */
  flats?: boolean;
}

export function PianoKeyboard({ low = 48, high = 72, targets = [], targetPcs = false, labels = 'c', targetStyle = 'solid', flats = false }: PianoProps) {
  const held = new Set(useHeldNotes());
  const lang = getState().settings.noteNames;
  const targetSet = new Set(targets);
  const targetPcSet = new Set(targets.map(pitchClass));
  const isTarget = (n: number) => (targetPcs ? targetPcSet.has(pitchClass(n)) : targetSet.has(n));

  const whites: number[] = [];
  for (let n = low; n <= high; n++) if (!isBlackKey(n)) whites.push(n);
  const w = 100 / whites.length;

  const down = async (n: number, e: PointerEvent) => {
    (e.currentTarget as Element).releasePointerCapture?.(e.pointerId);
    await ensureAudio();
    midi.inject('noteon', n);
  };
  const up = (n: number) => midi.held.has(n) && midi.inject('noteoff', n);

  const label = (n: number) => {
    if (labels === 'none') return null;
    if (labels === 'c' && pitchClass(n) !== 0) return null;
    if (labels === 'targets' && !isTarget(n)) return null;
    return <span class="key-label">{midiToName(n, lang, flats)}</span>;
  };

  const cls = (n: number) =>
    [isBlackKey(n) ? 'key black' : 'key white', held.has(n) ? 'held' : '', isTarget(n) ? `target ${targetStyle}` : '', held.has(n) && isTarget(n) ? 'hit' : '']
      .filter(Boolean)
      .join(' ');

  return (
    <div class="piano" role="group" aria-label="Clavier de piano">
      {whites.map((n, i) => (
        <div
          key={n}
          class={cls(n)}
          style={{ left: `${i * w}%`, width: `${w}%` }}
          onPointerDown={(e) => down(n, e as PointerEvent)}
          onPointerUp={() => up(n)}
          onPointerLeave={() => up(n)}
        >
          {label(n)}
        </div>
      ))}
      {whites.map((n, i) => {
        const b = n + 1;
        if (b > high || !isBlackKey(b)) return null;
        return (
          <div
            key={b}
            class={cls(b)}
            style={{ left: `${(i + 1) * w - w * 0.3}%`, width: `${w * 0.6}%` }}
            onPointerDown={(e) => down(b, e as PointerEvent)}
            onPointerUp={() => up(b)}
            onPointerLeave={() => up(b)}
          >
            {labels === 'all' || (labels === 'targets' && isTarget(b)) ? label(b) : null}
          </div>
        );
      })}
    </div>
  );
}
