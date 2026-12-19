import { useState } from 'preact/hooks';
import { AudioWaveform, Check, Piano, Sparkles, Music2 } from 'lucide-preact';
import { useMidiEvents, useMidiStatus } from '../../core/hooks';
import { RANKS } from '../../core/progress';
import { updateState } from '../../core/storage';
import { midiToName } from '../../core/theory';
import { navigate } from '../../router';

/** Accueil du premier lancement : présentation, test du clavier, durée de séance. */
export function Welcome() {
  const [step, setStep] = useState(0);
  const [heard, setHeard] = useState<number | null>(null);
  const status = useMidiStatus();
  useMidiEvents((e) => { if (e.type === 'noteon' && e.velocity > 0) setHeard(e.note); }, []);

  const finish = (m: 5 | 15 | 45) => {
    updateState((s) => { s.settings.sessionMinutes = m; s.settings.onboarded = true; });
    navigate('');
  };
  const skip = () => updateState((s) => { s.settings.onboarded = true; });

  return (
    <div class="grid" style={{ maxWidth: '760px' }}>
      <div class="card grid">
        <p class="muted small" style={{ margin: 0 }}>Étape {step + 1} sur 3</p>
        {step === 0 && (
          <>
            <h1 style={{ margin: 0 }}><Music2 size={26} /> Bienvenue, Loïc</h1>
            <p>Maestro t'accompagne de ton premier clic dans Live jusqu'à tes propres morceaux épiques et électro. Trois espaces, qui avancent ensemble :</p>
            <ul>
              <li><AudioWaveform size={16} /> <strong>Ableton &amp; Live</strong> : le logiciel, le MIDI, l'arrangement, et la démarche pour finir un morceau.</li>
              <li><Piano size={16} /> <strong>Clavier &amp; théorie</strong> : jouer au Launchkey, les accords, les gammes, le rythme et l'oreille.</li>
              <li><Sparkles size={16} /> <strong>Atelier</strong> : composer librement, explorer des styles, relever des missions, et un Coup de pouce quand tu bloques.</li>
            </ul>
            <p>Ton aventure suit cinq rangs : {RANKS.map((r) => r.name).join(', ')}. Chaque jour, la <strong>séance du jour</strong> mélange une leçon et des révisions pour que tu n'oublies rien.</p>
            <div class="row"><button class="btn btn-primary" onClick={() => setStep(1)}>C'est parti</button><button class="btn" onClick={skip}>Passer l'accueil</button></div>
          </>
        )}
        {step === 1 && (
          <>
            <h1 style={{ margin: 0 }}><Piano size={26} /> Ton clavier</h1>
            <p>Appuie sur une touche de ton Launchkey. Tu dois l'entendre, et Maestro la reconnaît.</p>
            {heard !== null
              ? <p class="ok"><Check size={18} /> Bien reçu : <strong>{midiToName(heard, 'fr')}</strong>. Ton clavier est prêt.</p>
              : status.busy?.length
                ? <p>Ton Launchkey est branché mais <strong>occupé, sans doute par Live</strong>. Sous Windows, un clavier ne parle souvent qu'à un logiciel à la fois. Ferme Live le temps de cet essai, ou garde Live et utilise le clavier d'ordinateur dans Maestro.</p>
                : status.connected.length
                  ? <p class="muted">Clavier détecté ({status.connected.join(', ')}). J'attends une note…</p>
                  : <p class="muted">Aucun clavier détecté pour l'instant. Branche le Launchkey en USB, ou continue avec le clavier d'ordinateur.</p>}
            <p class="small">Sans Launchkey, ton clavier d'ordinateur joue aussi : <strong>Q S D F G H J K</strong> pour les touches blanches, <strong>Z E T Y U</strong> pour les noires, <strong>W</strong> et <strong>X</strong> pour changer d'octave. Pour un accord, appuie sur plusieurs touches en même temps.</p>
            <p class="small muted">Le son arrive en retard ? Les Réglages ont un test de latence.</p>
            <div class="row"><button class="btn btn-primary" onClick={() => setStep(2)}>{heard !== null ? 'Suivant' : 'Continuer sans tester'}</button><button class="btn" onClick={() => setStep(0)}>Retour</button></div>
          </>
        )}
        {step === 2 && (
          <>
            <h1 style={{ margin: 0 }}><Sparkles size={26} /> Ta séance du jour</h1>
            <p>Combien de temps veux-tu pratiquer par jour ? Mieux vaut un peu chaque jour que beaucoup une fois par semaine. Tu pourras changer à tout moment depuis l'accueil.</p>
            <div class="row">
              <button class="btn" onClick={() => finish(5)}>5 min, juste les révisions</button>
              <button class="btn btn-primary" onClick={() => finish(15)}>15 min, le bon rythme</button>
              <button class="btn" onClick={() => finish(45)}>45 min, je fonce</button>
            </div>
            <p class="small muted">Astuce : dans Live, garde Maestro ouvert à côté. Les étapes marquées « vérifié dans Live » se valident toutes seules si le pont Live est installé (Réglages, section Live).</p>
          </>
        )}
      </div>
    </div>
  );
}
