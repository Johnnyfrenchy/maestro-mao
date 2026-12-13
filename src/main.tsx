import { render } from 'preact';
import '@fontsource-variable/outfit';
import '@fontsource-variable/inter';
import './styles/global.css';
import { App } from './app';
import { midi } from './core/midi';

midi.start();
render(<App />, document.getElementById('app')!);
