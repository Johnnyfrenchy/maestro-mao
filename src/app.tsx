import { useEffect } from 'preact/hooks';
import { AudioWaveform, Flame, Gem, Home as HomeIcon, Piano, Settings as SettingsIcon, Sparkles, Music2 } from 'lucide-preact';
import { useRoute } from './router';
import { MidiStatus } from './components/MidiStatus';
import { UpdateBanner } from './components/UpdateBanner';
import { Home } from './spaces/home/Home';
import { AbletonSpace } from './spaces/ableton/AbletonSpace';
import { KeyboardSpace } from './spaces/keyboard/KeyboardSpace';
import { AtelierSpace } from './spaces/atelier/AtelierSpace';
import { Settings } from './spaces/home/Settings';
import { Welcome } from './spaces/home/Welcome';
import { useAppState } from './core/hooks';
import { rankFor } from './core/progress';
import { streakWithJoker } from './core/session';
import { startBridge } from './core/bridge';
import { syncUnlockedCards } from './core/unlocks';

const NAV = [
  { path: '', label: 'Accueil', c: 'accent', Icon: HomeIcon },
  { path: 'ableton', label: 'Ableton & Live', c: 'ableton', Icon: AudioWaveform },
  { path: 'clavier', label: 'Clavier & théorie', c: 'keys', Icon: Piano },
  { path: 'atelier', label: 'Atelier', c: 'atelier', Icon: Sparkles },
];

let bridged = false;

export function App() {
  const route = useRoute();
  const state = useAppState();
  useEffect(() => { if (!bridged) { bridged = true; startBridge(); syncUnlockedCards(); } }, []);
  const section = route[0] ?? '';
  const rank = rankFor(state.xp);
  const { days } = streakWithJoker(state.practice);

  let page;
  if (!state.settings.onboarded && section !== 'reglages') page = <Welcome />;
  else if (section === 'ableton') page = <AbletonSpace route={route.slice(1)} />;
  else if (section === 'clavier') page = <KeyboardSpace route={route.slice(1)} />;
  else if (section === 'atelier') page = <AtelierSpace route={route.slice(1)} />;
  else if (section === 'reglages') page = <Settings />;
  else page = <Home />;

  return (
    <div class="layout">
      <nav class="sidebar" aria-label="Navigation principale">
        <div class="brand">
          <span class="brand-logo"><Music2 size={22} strokeWidth={2.6} /></span>
          <span class="brand-name">Maestro</span>
        </div>
        <div class="stat-pills">
          <span class="stat-pill flame" title="Série de jours de pratique"><Flame size={20} fill="currentColor" /> {days}</span>
          <span class="stat-pill gold" title="Points d'expérience"><Gem size={19} fill="currentColor" /> {state.xp}</span>
          <span class="rank-pill"><Sparkles size={16} /> {rank.name}<small>rang</small></span>
        </div>
        {NAV.map(({ path, label, c, Icon }) => (
          <a
            key={path}
            href={`#/${path}`}
            class={`nav-item ${section === path ? 'active' : ''}`}
            aria-current={section === path ? 'page' : undefined}
            style={{ '--c': `var(--${c})`, '--c-dark': `var(--${c}-dark)`, '--c-soft': `var(--${c}-soft)`, '--c-ink': c === 'accent' ? 'var(--accent-dark)' : `var(--${c}-ink)` } as never}
          >
            <span class="nav-ico"><Icon size={22} strokeWidth={2.3} /></span>
            {label}
          </a>
        ))}
        <div class="sidebar-footer">
          <MidiStatus />
          <a href="#/reglages" class={`nav-item small ${section === 'reglages' ? 'active' : ''}`}>
            <SettingsIcon size={18} /> Réglages et sauvegarde
          </a>
        </div>
      </nav>
      <main class="main"><UpdateBanner />{page}</main>
    </div>
  );
}
