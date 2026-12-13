import { useEffect } from 'preact/hooks';
import { useRoute } from './router';
import { MidiStatus } from './components/MidiStatus';
import { Home } from './spaces/home/Home';
import { AbletonSpace } from './spaces/ableton/AbletonSpace';
import { KeyboardSpace } from './spaces/keyboard/KeyboardSpace';
import { Atelier } from './spaces/atelier/Atelier';
import { Settings } from './spaces/home/Settings';
import { useAppState } from './core/hooks';
import { rankFor } from './core/progress';
import { startBridge } from './core/bridge';

const NAV = [
  { path: '', label: 'Accueil', color: 'var(--accent)' },
  { path: 'ableton', label: 'Ableton & Live', color: 'var(--ableton)' },
  { path: 'clavier', label: 'Clavier & théorie', color: 'var(--keys)' },
  { path: 'atelier', label: 'Atelier', color: 'var(--atelier)' },
];

let bridged = false;

export function App() {
  const route = useRoute();
  const state = useAppState();
  useEffect(() => { if (!bridged) { bridged = true; startBridge(); } }, []);
  const section = route[0] ?? '';
  const rank = rankFor(state.xp);

  let page;
  if (section === 'ableton') page = <AbletonSpace route={route.slice(1)} />;
  else if (section === 'clavier') page = <KeyboardSpace route={route.slice(1)} />;
  else if (section === 'atelier') page = <Atelier />;
  else if (section === 'reglages') page = <Settings />;
  else page = <Home />;

  return (
    <div class="layout">
      <nav class="sidebar">
        <div class="brand">Maes<span>tro</span></div>
        {NAV.map((n) => (
          <a key={n.path} href={`#/${n.path}`} class={`nav-item ${section === n.path ? 'active' : ''}`}>
            <span class="nav-dot" style={{ background: n.color }} />
            {n.label}
          </a>
        ))}
        <div class="sidebar-footer">
          <div class="small muted" style={{ padding: '0 10px' }}>Rang : <strong style={{ color: 'var(--text)' }}>{rank.name}</strong> · {state.xp} XP</div>
          <MidiStatus />
          <a href="#/reglages" class={`nav-item small ${section === 'reglages' ? 'active' : ''}`}>Réglages et sauvegarde</a>
        </div>
      </nav>
      <main class="main">{page}</main>
    </div>
  );
}
