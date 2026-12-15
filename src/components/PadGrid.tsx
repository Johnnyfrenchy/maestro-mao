// Grille de 16 pads (2 × 8), disposée comme les pads du Launchkey en mode Drum. Cliquable, et s'allume quand on joue.
import { useEffect, useState } from 'preact/hooks';
import { midi } from '../core/midi';
import { DRUM_NAMES, PAD_ROWS, drumNoteOf, keyForDrum } from '../core/drums';
import './padgrid.css';

export function PadGrid({ targets = [], used }: { targets?: number[]; used?: number[] }) {
  const [lit, setLit] = useState<Set<number>>(new Set());
  useEffect(() => midi.events.on((ev) => {
    if (ev.type === 'cc') return;
    const d = drumNoteOf(ev);
    if (d === null) return;
    setLit((s) => {
      const n = new Set(s);
      if (ev.type === 'noteon') n.add(d); else n.delete(d);
      return n;
    });
    if (ev.type === 'noteon') setTimeout(() => setLit((s) => { const n = new Set(s); n.delete(d); return n; }), 160);
  }), []);

  const hit = (note: number, e: PointerEvent) => {
    // Plus on tape bas sur le pad, plus c'est fort (de 40 à 127).
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const v = Math.round(40 + 87 * Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)));
    midi.injectPad('noteon', note, v);
    setTimeout(() => midi.injectPad('noteoff', note, 0), 120);
  };

  return (
    <div class="padgrid" role="group" aria-label="Pads de batterie">
      {PAD_ROWS.map((row, ri) => (
        <div key={ri} class="padgrid-row">
          {row.map((note) => {
            const isUsed = !used || used.includes(note);
            const key = keyForDrum(note);
            return (
              <button
                key={note}
                class={`pad ${targets.includes(note) ? 'target' : ''} ${lit.has(note) ? 'lit' : ''} ${isUsed ? '' : 'dim'}`}
                onPointerDown={(e) => hit(note, e as unknown as PointerEvent)}
                title={`${DRUM_NAMES[note]} (note ${note})`}
              >
                <span class="pad-name">{DRUM_NAMES[note]}</span>
                {key && <kbd>{key}</kbd>}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
