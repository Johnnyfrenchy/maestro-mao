// Statut des connexions : clavier MIDI et Ableton Live (ouvert ? relié ?).
import { releaseMidi, reconnectMidi } from '../core/midi';
import { useLiveLink, useLiveStatus, useMidiStatus } from '../core/hooks';

function Line({ on, title, detail }: { on: boolean | 'partial'; title: string; detail: string }) {
  const color = on === true ? 'var(--ok)' : on === 'partial' ? 'var(--gold, #ffb020)' : 'var(--border)';
  return (
    <div>
      <div class="row" style={{ gap: 8 }}>
        <span class="nav-dot" style={{ background: color, width: 9, height: 9, borderRadius: '50%', display: 'inline-block' }} />
        <strong>{title}</strong>
      </div>
      <div class="muted" style={{ marginTop: 1, fontSize: '.78rem' }}>{detail}</div>
    </div>
  );
}

export function MidiStatus() {
  const s = useMidiStatus();
  const liveSt = useLiveStatus();
  const link = useLiveLink();
  const name = s.connected.find((n) => /launchkey/i.test(n)) ?? s.connected[0];
  const liveOn: boolean | 'partial' = liveSt.running ? (link.port ? true : 'partial') : false;
  const liveDetail = !link.available
    ? 'Détection disponible dans le logiciel installé'
    : liveSt.running
      ? link.port ? `${liveSt.name ?? 'Live'} · relié via ${link.port}` : `${liveSt.name ?? 'Live'} ouvert · pas encore relié`
      : link.port ? `Relié via ${link.port} · Live fermé` : 'Live fermé';
  const busy = !name && s.busy.length > 0;
  const hasKeyboard = s.backend === 'tauri' && (s.connected.length > 0 || s.busy.length > 0 || s.released);
  const stop = (e: Event) => { e.preventDefault(); e.stopPropagation(); };
  const kbDot: boolean | 'partial' = name ? true : busy || s.released ? 'partial' : false;
  const kbTitle = name ? 'Clavier connecté' : s.released ? 'Clavier laissé à Live' : busy ? 'Launchkey occupé, sans doute par Live' : 'Aucun clavier';
  const kbDetail = name
    ? name
    : s.released
      ? 'Maestro n\'écoute plus le clavier. Clique sur « Reprendre le clavier » quand tu veux rejouer ici.'
      : busy
        ? 'Un autre logiciel utilise déjà le port MIDI. Ferme-le ou laisse le clavier à Live, Maestro réessaie tout seul.'
        : s.error ? s.error : 'Branche ton Launchkey en USB. Sinon : souris ou touches Q S D F…';
  return (
    <div class="card small" style={{ padding: '10px 12px', display: 'grid', gap: 8, color: 'inherit' }}>
      <Line on={kbDot} title={kbTitle} detail={kbDetail} />
      {hasKeyboard && (
        <button
          type="button"
          class="btn small"
          onClick={(e) => { stop(e); void (s.released ? reconnectMidi() : releaseMidi()); }}
        >
          {s.released ? 'Reprendre le clavier' : 'Laisser le clavier à Live'}
        </button>
      )}
      <Line on={liveOn} title={liveSt.running ? 'Ableton Live détecté' : 'Ableton Live'} detail={liveDetail} />
      <a href="#/reglages" class="small">Réglages MIDI et Live</a>
    </div>
  );
}
