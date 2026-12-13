import { useState } from 'preact/hooks';
import { Download, Settings as Cog, Trash2, Upload, Volume2, Database, RefreshCw } from 'lucide-preact';
import { exportState, importState, resetState, updateState } from '../../core/storage';
import { useAppState } from '../../core/hooks';
import { isSoundOn, setSoundOn } from '../../core/bridge';
import { AudioLatency } from '../../components/AudioLatency';
import { LivePanel, LiveVisionPanel } from '../../components/LivePanel';
import { UpdateSettings } from '../../components/UpdateBanner';
import { AudioWaveform } from 'lucide-preact';
import { localDayKey } from '../../core/dates';

export function Settings() {
  const s = useAppState();
  const [sound, setSound] = useState(isSoundOn());
  const [msg, setMsg] = useState<string | null>(null);

  const download = () => {
    const blob = new Blob([exportState()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `maestro-sauvegarde-${localDayKey()}.json`;
    a.click();
  };
  const upload = async (e: Event) => {
    const f = (e.currentTarget as HTMLInputElement).files?.[0];
    if (!f) return;
    try { importState(await f.text()); setMsg('Sauvegarde restaurée.'); } catch (err) { setMsg(String(err)); }
  };

  return (
    <div class="grid" style={{ maxWidth: 720 }}>
      <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Cog size={30} color="var(--accent)" /> Réglages et sauvegarde</h1>
      <div class="card grid">
        <h3 class="row"><Volume2 size={20} color="var(--keys-dark)" /> Son et notes</h3>
        <label class="row"><input type="checkbox" checked={sound} onChange={(e) => { const v = (e.currentTarget as HTMLInputElement).checked; setSound(v); setSoundOn(v); }} /> Le Launchkey joue le piano de Maestro (décoche si Live joue déjà le son)</label>
        <AudioLatency />
        <label class="row">Noms des notes :
          <select value={s.settings.noteNames} onChange={(e) => updateState((st) => { st.settings.noteNames = (e.currentTarget as HTMLSelectElement).value as 'fr' | 'en'; })}>
            <option value="fr">Do Ré Mi</option>
            <option value="en">C D E</option>
          </select>
        </label>
        <p class="small muted">Clavier d'ordinateur : Q S D F G H J K L M pour les touches blanches, Z E T Y U O P pour les noires, W et X pour changer d'octave.</p>
      </div>
      <div class="card grid" id="live">
        <h3 class="row"><AudioWaveform size={20} color="var(--ableton)" /> Connexion à Ableton Live</h3>
        <h4 style={{ margin: '4px 0 0' }}>Niveau 1 : Maestro joue dans Live</h4>
        <LivePanel />
        <h4 style={{ margin: '12px 0 0' }}>Niveau 2 : Maestro voit ce que tu fais dans Live</h4>
        <p class="small muted">Optionnel. Avec ça, certains exercices du parcours Ableton se valident tout seuls quand tu les fais dans Live.</p>
        <LiveVisionPanel />
      </div>
      <div class="card grid">
        <h3 class="row"><RefreshCw size={20} color="var(--accent)" /> Mises à jour</h3>
        <UpdateSettings />
      </div>
      <div class="card grid">
        <h3 class="row"><Database size={20} color="var(--accent)" /> Sauvegarde</h3>
        <p class="muted">Ta progression est enregistrée sur ce PC. Exporte-la de temps en temps pour la garder au chaud.</p>
        <div class="row">
          <button class="btn btn-primary" onClick={download}><Download size={16} /> Exporter ma progression</button>
          <label class="btn"><Upload size={16} /> Importer… <input type="file" accept="application/json" hidden onChange={upload} /></label>
          <button class="btn" onClick={() => { if (confirm('Tout effacer ?')) resetState(); }}><Trash2 size={16} color="var(--err)" /> Tout réinitialiser</button>
        </div>
        {msg && <div class="feedback info">{msg}</div>}
      </div>
    </div>
  );
}
