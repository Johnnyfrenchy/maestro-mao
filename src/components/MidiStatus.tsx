import { useMidiStatus } from '../core/hooks';

export function MidiStatus() {
  const s = useMidiStatus();
  const name = s.connected.find((n) => /launchkey/i.test(n)) ?? s.connected[0];
  return (
    <div class="card small" style={{ padding: '10px 12px' }}>
      <div class="row" style={{ gap: 8 }}>
        <span class="nav-dot" style={{ background: name ? 'var(--ok)' : 'var(--border)' }} />
        <strong>{name ? 'Clavier connecté' : 'Aucun clavier'}</strong>
      </div>
      <div class="muted" style={{ marginTop: 2 }}>
        {name ?? (s.error ? s.error : 'Branche ton Launchkey en USB. En attendant : souris ou touches Q S D F…')}
      </div>
    </div>
  );
}
