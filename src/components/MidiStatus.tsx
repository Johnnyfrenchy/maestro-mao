// Statut des connexions : clavier MIDI et Ableton Live (ouvert ? relié ?).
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
  return (
    <a href="#/reglages" class="card small" style={{ padding: '10px 12px', display: 'grid', gap: 8, textDecoration: 'none', color: 'inherit' }}>
      <Line on={!!name} title={name ? 'Clavier connecté' : 'Aucun clavier'} detail={name ?? (s.error ? s.error : 'Branche ton Launchkey en USB. Sinon : souris ou touches Q S D F…')} />
      <Line on={liveOn} title={liveSt.running ? 'Ableton Live détecté' : 'Ableton Live'} detail={liveDetail} />
    </a>
  );
}
