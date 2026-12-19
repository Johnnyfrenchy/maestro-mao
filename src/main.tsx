import { render } from 'preact';
import '@fontsource-variable/outfit';
import '@fontsource-variable/inter';
import './styles/global.css';
import { App } from './app';
import { midi } from './core/midi';
import { live } from './core/live';
import { restoreFromFileIfNeeded } from './core/storage';

midi.start();
live.start();
restoreFromFileIfNeeded()
  .catch(() => false)
  .finally(() => render(<App />, document.getElementById('app')!));
