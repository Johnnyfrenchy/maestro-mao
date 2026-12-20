// Réglages du son : moteur natif rapide (WASAPI) et mesure de la latence de la WebView.
import { useEffect, useState } from 'preact/hooks';
import { audioLatencyMs, ensureAudio } from '../core/audio';
import { nativeStatus, onNativeChange, setNativeBlock, setNativeEnabled, setNativeExclusive } from '../core/nativePiano';
import { getVolume, setVolume } from '../core/bridge';

export function AudioLatency() {
  const [lat, setLat] = useState<{ base: number; output: number } | null>(null);
  const [st, setSt] = useState(nativeStatus());
  const [vol, setVol] = useState(getVolume());
  useEffect(() => { const off = onNativeChange(() => setSt(nativeStatus())); return () => { off(); }; }, []);
  const measure = async () => { await ensureAudio(); setLat(audioLatencyMs()); };
  const total = lat ? lat.base + lat.output : 0;
  return (
    <div class="grid" style={{ gap: 6 }}>
      <label class="row">
        Volume
        <input type="range" min={0} max={2} step={0.05} value={vol} style={{ flex: 1, maxWidth: 260 }}
          onInput={(e) => { const v = Number((e.currentTarget as HTMLInputElement).value); setVol(v); setVolume(v); }} />
        <strong>{Math.round(vol * 100)} %</strong>
      </label>
      {st.available && (
        <>
          <label class="row">
            <input type="checkbox" checked={st.enabled} onChange={(e) => setNativeEnabled((e.currentTarget as HTMLInputElement).checked)} />
            Moteur de son rapide (le Launchkey joue le piano sans passer par l'interface)
          </label>
          <p class="small muted" style={{ margin: 0 }}>
            {st.error ? `Moteur rapide indisponible : ${st.error}. Maestro utilise le son classique.`
              : st.ready ? (st.enabled ? `Moteur rapide actif (son Windows WASAPI, partagé avec Live${st.output ? ` : ${st.output}` : ''}).` : 'Moteur rapide prêt, mais désactivé.')
              : 'Chargement du piano rapide…'}
          </p>
          {st.enabled && !st.error && (
            <>
              <label class="row">
                <input type="checkbox" checked={st.exclusive} onChange={(e) => setNativeExclusive((e.currentTarget as HTMLInputElement).checked)} />
                Mode exclusif (le plus réactif, comme Live en ASIO)
              </label>
              <p class="small muted" style={{ margin: 0 }}>
                Maestro prend ta carte son pour lui seul : plus de mixeur Windows, donc beaucoup moins de délai. Il ne la garde que
                quand sa fenêtre est au premier plan : dès que tu passes à YouTube, Live ou une autre fenêtre, il la rend et repasse
                en mode partagé. Si une autre appli affiche une erreur de son, clique ailleurs que dans Maestro puis relance la lecture.
              </p>
              {st.exclusive && (
                <label class="row">
                  Taille du bloc
                  <select value={String(st.block)} onChange={(e) => setNativeBlock(Number((e.currentTarget as HTMLSelectElement).value))}>
                    <option value="128">128 (le plus réactif)</option>
                    <option value="256">256 (conseillé)</option>
                    <option value="512">512 (le plus stable)</option>
                  </select>
                  <span class="small muted">Si le son craque, monte d'un cran, comme la taille du tampon dans Live.</span>
                </label>
              )}
            </>
          )}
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
