import { useState } from 'preact/hooks';
import { PianoKeyboard } from '../../components/PianoKeyboard';
import { playSequence } from '../../core/audio';
import { NOTE_NAMES_FR, ROMAN, SCALES, diatonicTriad, scaleById, scaleNotes } from '../../core/theory';
import './atelier.css';

const HEPTA = (id: string) => scaleById(id).intervals.length === 7;

export function Atelier() {
  const [tonic, setTonic] = useState(0);
  const [scaleId, setScaleId] = useState('minor');
  const [prog, setProg] = useState<number[] | null>(null);

  const scale = scaleById(scaleId);
  const root = 48 + tonic;
  const targets = scaleNotes(root, scaleId, false);

  const randomProg = async () => {
    if (!HEPTA(scaleId)) return;
    // I au départ, 3 autres degrés au hasard : ça sonne presque toujours bien.
    const degrees = [0, ...Array.from({ length: 3 }, () => Math.floor(Math.random() * 7))];
    setProg(degrees);
    await playSequence(degrees.map((d) => diatonicTriad(root, scaleId, d)), 1.2);
  };

  return (
    <div class="atelier">
      <h1>Atelier de composition</h1>
      <section class="card atelier-intro">
        <p>
          <strong>Bientôt (V2) :</strong> tu choisis une tonalité et une ambiance, et l'Atelier te propose des progressions d'accords et des idées de mélodie.
          Tu les joues au Launchkey pour les faire tiennes, puis, en V3, tu les envoies directement dans Live.
        </p>
        <p class="muted small">En attendant, voici un bac à sable pour improviser sans fausse note.</p>
      </section>

      <section class="card">
        <h2>Bac à sable</h2>
        <div class="row atelier-controls">
          <label class="small muted">Tonique
            <select value={tonic} onChange={(e) => { setTonic(+(e.currentTarget as HTMLSelectElement).value); setProg(null); }}>
              {NOTE_NAMES_FR.map((n, i) => <option key={i} value={i}>{n}</option>)}
            </select>
          </label>
          <label class="small muted">Gamme
            <select value={scaleId} onChange={(e) => { setScaleId((e.currentTarget as HTMLSelectElement).value); setProg(null); }}>
              {SCALES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
          <span class="chip">{scale.mood}</span>
        </div>
        <p class="muted small">Les touches colorées sont dans la gamme : joue-les dans l'ordre que tu veux, tout sonnera juste.</p>
        <PianoKeyboard low={48} high={84} targets={targets} targetPcs labels="targets" />
        <div class="row atelier-prog">
          <button class="btn btn-primary" disabled={!HEPTA(scaleId)} onClick={randomProg}>Écouter une progression au hasard</button>
          {!HEPTA(scaleId) && <span class="small muted">Choisis une gamme à 7 notes pour les accords.</span>}
          {prog && <span class="atelier-chords">{prog.map((d, i) => <span key={i} class="chip selected">{ROMAN[d]}</span>)}</span>}
        </div>
      </section>
    </div>
  );
}
