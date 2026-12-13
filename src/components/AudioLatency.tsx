// Affiche la latence audio mesurée par Windows/WebView, avec des conseils si elle est élevée.
import { useState } from 'preact/hooks';
import { audioLatencyMs, ensureAudio } from '../core/audio';

export function AudioLatency() {
  const [lat, setLat] = useState<{ base: number; output: number } | null>(null);
  const measure = async () => { await ensureAudio(); setLat(audioLatencyMs()); };
  const total = lat ? lat.base + lat.output : 0;
  return (
    <div class="grid" style={{ gap: 6 }}>
      <div class="row">
        <button class="btn" onClick={measure}>Mesurer la latence du son</button>
        {lat && <span>Latence de sortie : <strong>{total} ms</strong> <span class="muted small">(tampon {lat.base} ms + carte son {lat.output} ms)</span></span>}
      </div>
      {lat && total > 30 && (
        <p class="small muted" style={{ margin: 0 }}>
          C'est la carte son de Windows qui ajoute ce délai. Astuces : branche un casque filaire (le Bluetooth ajoute 100 à 200 ms),
          coupe les « améliorations audio » de Windows (Paramètres › Son › ta sortie › Améliorations audio : désactivé),
          ou décoche l'option au-dessus et joue le son directement dans Live avec ton pilote ASIO.
        </p>
      )}
    </div>
  );
}
