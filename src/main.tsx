import { render } from 'preact';
import './styles/global.css';
import { App } from './app';
import { midi } from './core/midi';

midi.start();
render(<App />, document.getElementById('app')!);
