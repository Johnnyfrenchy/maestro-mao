// Mise à jour : vérifie la dernière version publiée sur GitHub au démarrage, et propose de l'installer.
import { useEffect, useState } from 'preact/hooks';
import { Download, RefreshCw } from 'lucide-preact';

const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

export interface UpdateInfo { current: string; latest: string; available: boolean; url: string | null; notes: string }

async function invoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  const core = await import('@tauri-apps/api/core');
  return core.invoke<T>(cmd, args);
}
export const checkUpdate = () => invoke<UpdateInfo>('update_check');
export const installUpdate = (url: string) => invoke<void>('update_install', { url });

function InstallButton({ info }: { info: UpdateInfo }) {
  const [state, setState] = useState<'idle' | 'busy' | string>('idle');
  return (
    <>
      <button class="btn btn-primary" disabled={state === 'busy'} onClick={async () => {
        setState('busy');
        try { await installUpdate(info.url!); } catch (e) { setState(String(e)); }
      }}>
        <Download size={16} /> {state === 'busy' ? 'Téléchargement…' : `Installer la ${info.latest}`}
      </button>
      {state !== 'idle' && state !== 'busy' && <span class="small" style={{ color: 'var(--err, #c33)' }}>{state}</span>}
    </>
  );
}

/** Bandeau discret en haut de l'app quand une nouvelle version existe. */
export function UpdateBanner() {
  const [info, setInfo] = useState<UpdateInfo | null>(null);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    if (!isTauri) return;
    checkUpdate().then(setInfo).catch(() => {});
  }, []);
  if (!info?.available || hidden) return null;
  return (
    <div class="card row" style={{ margin: '0 0 16px', gap: 12, justifyContent: 'space-between', borderColor: 'var(--accent)' }}>
      <span><strong>Nouvelle version de Maestro : {info.latest}</strong> <span class="muted">(tu as la {info.current})</span></span>
      <span class="row" style={{ gap: 8 }}>
        <InstallButton info={info} />
        <button class="btn" onClick={() => setHidden(true)}>Plus tard</button>
      </span>
    </div>
  );
}

/** Carte des réglages : version actuelle + vérification manuelle. */
export function UpdateSettings() {
  const [info, setInfo] = useState<UpdateInfo | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  if (!isTauri) return <p class="muted">Les mises à jour se font dans le logiciel installé.</p>;
  const check = async () => {
    setMsg('Je regarde…');
    try {
      const i = await checkUpdate();
      setInfo(i);
      setMsg(i.available ? null : `Tu as la dernière version (${i.current}).`);
    } catch (e) { setMsg(String(e)); }
  };
  return (
    <div class="grid">
      <p class="muted">Maestro vérifie tout seul au démarrage s'il existe une nouvelle version. Ta progression est gardée.</p>
      <div class="row">
        <button class="btn" onClick={check}><RefreshCw size={16} /> Rechercher une mise à jour</button>
        {info?.available && <InstallButton info={info} />}
      </div>
      {msg && <div class="feedback info">{msg}</div>}
    </div>
  );
}
