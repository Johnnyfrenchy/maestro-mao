// Bac à sable : improviser sans fausse note, avec verrouillage de gamme et accords à une touche.
import { usePracticeTimer } from '../../core/practiceTimer';
import { useEffect, useState } from 'preact/hooks';
import { Dices } from 'lucide-preact';
import { PianoKeyboard } from '../../components/PianoKeyboard';
import { NOTE_NAMES_FR, NOTE_NAMES_FR_FLAT, SCALES, scaleById, scaleNotes } from '../../core/theory';
import { setNoteMap } from '../../core/bridge';
import { midi } from '../../core/midi';
import { chordOnNote, lockNote, type LockMode } from '../../core/sandbox';

// Tonalités usuellement écrites en bémols (pour nommer les notes).
const FLAT_TONICS = new Set([1, 3, 5, 8, 10]);

export function Sandbox() {
  usePracticeTimer();
  const [tonic, setTonic] = useState(0);
  const [scaleId, setScaleId] = useState('minor');
  const [lock, setLock] = useState<LockMode>('off');
  const [chords, setChords] = useState<'off' | 3 | 4>('off');
  const [last, setLast] = useState<{ name: string; roman: string } | null>(null);
  const scale = scaleById(scaleId);
  const names = FLAT_TONICS.has(tonic) || (tonic === 0 && ['minor', 'dorian', 'phrygian', 'blues', 'pentatonic-minor', 'mixolydian'].includes(scaleId)) ? NOTE_NAMES_FR_FLAT : NOTE_NAMES_FR;
  const flats = names === NOTE_NAMES_FR_FLAT;
  const targets = scaleNotes(48 + tonic, scaleId, false);
  const canChord = scale.intervals.length === 7;
  const chordSize = canChord && chords !== 'off' ? chords : null;

  // Le son passe par ce filtre tant que le bac à sable est affiché.
  useEffect(() => {
    if (lock === 'off' && !chordSize) { setNoteMap(null); return; }
    setNoteMap((note) => {
      const n = lockNote(note, tonic, scale.intervals, chordSize && lock === 'off' ? 'snap' : lock);
      if (n === null) return [];
      if (!chordSize) return [n];
      return chordOnNote(n, tonic, scale.intervals, chordSize, names)?.notes ?? [n];
    });
    return () => setNoteMap(null);
  }, [lock, chordSize, tonic, scaleId]);
  useEffect(() => () => setNoteMap(null), []);

  // Affiche l'accord (ou la note) entendu.
  useEffect(() => midi.events.on((ev) => {
    if (ev.type !== 'noteon') return;
    const n = lockNote(ev.note, tonic, scale.intervals, chordSize && lock === 'off' ? 'snap' : lock);
    if (n === null) { setLast({ name: 'Fausse note ignorée', roman: '' }); return; }
    if (chordSize) {
      const c = chordOnNote(n, tonic, scale.intervals, chordSize, names);
      if (c) setLast({ name: c.name, roman: c.roman });
    } else if (n !== ev.note) setLast({ name: `${names[ev.note % 12]} corrigé en ${names[n % 12]}`, roman: '' });
    else setLast(null);
  }), [lock, chordSize, tonic, scaleId]);

  return (
    <section class="card">
      <h2 class="at-h"><Dices size={22} color="var(--atelier)" /> Bac à sable : improviser sans fausse note</h2>
      <div class="row atelier-controls">
        <label class="small muted">Tonique
          <select value={tonic} onChange={(e) => setTonic(+(e.currentTarget as HTMLSelectElement).value)}>
            {names.map((n, i) => <option key={i} value={i}>{n}</option>)}
          </select>
        </label>
        <label class="small muted">Gamme
          <select value={scaleId} onChange={(e) => setScaleId((e.currentTarget as HTMLSelectElement).value)}>
            {SCALES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <span class="chip gold">{scale.mood}</span>
      </div>
      <div class="row atelier-controls">
        <div class="small muted">Fausses notes
          <div class="row chips-atelier" style={{ gap: 6, marginTop: 4 }}>
            {([['off', 'Autorisées'], ['ignore', 'Bloquées'], ['snap', 'Corrigées']] as const).map(([v, l]) => (
              <button key={v} class={`chip ${lock === v ? 'selected' : ''}`} aria-pressed={lock === v} onClick={() => setLock(v)}>{l}</button>
            ))}
          </div>
        </div>
        <div class="small muted">Une touche = un accord
          <div class="row chips-atelier" style={{ gap: 6, marginTop: 4 }}>
            {([['off', 'Non'], [3, 'Triades'], [4, 'Septièmes']] as const).map(([v, l]) => (
              <button key={String(v)} class={`chip ${chords === v ? 'selected' : ''}`} aria-pressed={chords === v} disabled={v !== 'off' && !canChord} onClick={() => setChords(v)}>{l}</button>
            ))}
          </div>
        </div>
      </div>
      <p class="muted small">
        Les touches colorées sont dans la gamme.
        {lock === 'ignore' && ' Les autres ne sonnent pas.'}
        {lock === 'snap' && ' Les autres sont ramenées à la note de la gamme la plus proche, comme le mode Scale de Live.'}
        {chordSize && ' Chaque touche joue l’accord de la gamme construit sur elle, comme le Chord Mode du Launchkey.'}
        {!canChord && chords !== 'off' && ' (Les accords à une touche marchent avec les gammes de 7 notes.)'}
      </p>
      <div class="sb-last" aria-live="polite" style={{ minHeight: 28, marginBottom: 8 }}>
        {last && <span class="chip selected" style={{ fontSize: 15 }}><strong>{last.name}</strong>{last.roman && <> · degré {last.roman}</>}</span>}
      </div>
      <PianoKeyboard low={48} high={84} targets={targets} targetPcs labels="targets" flats={flats} />
    </section>
  );
}
