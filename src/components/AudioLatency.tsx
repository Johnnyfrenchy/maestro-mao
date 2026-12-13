// Réglages du son : moteur natif rapide (WASAPI) et mesure de la latence de la WebView.
import { useEffect, useState } from 'preact/hooks';
import { audioLatencyMs, ensureAudio } from '../core/audio';
import { nativeStatus, onNativeChange, setNativeEnabled } from '../core/nativePiano';

export function AudioLatency() {
  const [lat, setLat] = useState<{ base: number; output: number } | null>(null);
  const [st, setSt] = useState(nativeStatus());
  useEffect(() => { const off = onNativeChange(() => setSt(nativeStatus())); return () => { off(); }; }, []);
  const measure = async () => { await ensureAudio(); setLat(audioLatencyMs()); };
  const total = lat ? lat.base + lat.output : 0;
  return (
    <div class="grid" style={{ gap: 6 }}>
      {st.available && (
        <>
          <label class="row">
            <input type="checkbox" checked={st.enabled} onChange={(e) => setNativeEnabled((e.currentTarget as HTMLInputElement).checked)} />
            Moteur de son rapide (le Launchkey joue le piano sans passer par l'interface)
          </label>
          <p class="small muted" style={{ margin: 0 }}>
            {st.error ? `Moteur rapide indisponible : ${st.error}. Maestro utilise le son classique.`
              : st.ready ? (st.enabled ? 'Moteur rapide actif (son Windows WASAPI, partagé avec Live).' : 'Moteur rapide prêt, mais désactivé.')
              : 'Chargement du piano rapide…'}
          </p>
        </>
      )}
      {!(st.available && st.enabled && st.ready) && (
        <div class="row">
          <button class="btn" onClick={measure}>Mesurer la latence du son</button>
          {lat && <span>Latence de sortie : <strong>{total} ms</strong> <span class="muted small">(tampon {lat.base} ms + carte son {lat.output} ms)</span></span>}
        </div>
      )}
      {lat && total > 30 && (
        <p class="small muted" style={{ margin: 0 }}>
          C'est la carte son de Windows qui ajoute ce délai. Astuces : branche un casque filaire (le Bluetooth ajoute 100 à 200 ms),
          coupe les « améliorations audio » de Windows, ou décoche l'option au-dessus et joue le son dans Live avec ton pilote ASIO.
        </p>
      )}
    </div>
  );
}
