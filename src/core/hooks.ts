// Hooks Preact pour s'abonner aux services.
import { useEffect, useState } from 'preact/hooks';
import { midi, type MidiEvent, type MidiStatus } from './midi';
import { getState, stateChanged, type AppState } from './storage';

export function useAppState(): AppState {
  const [s, set] = useState(getState());
  useEffect(() => stateChanged.on(set), []);
  return s;
}

export function useHeldNotes(): number[] {
  const [n, set] = useState(midi.heldNotes());
  useEffect(() => midi.heldChanged.on(set), []);
  return n;
}

export function useMidiStatus(): MidiStatus {
  const [s, set] = useState(midi.status);
  useEffect(() => midi.statusChanged.on(set), []);
  return s;
}

export function useMidiEvents(fn: (e: MidiEvent) => void, deps: unknown[] = []) {
  useEffect(() => midi.events.on(fn), deps);
}

import { live, type LiveLinkStatus, type LiveStatus } from './live';

export function useLiveStatus(): LiveStatus {
  const [s, set] = useState(live.status);
  useEffect(() => live.statusChanged.on(set), []);
  return s;
}

export function useLiveLink(): LiveLinkStatus {
  const [s, set] = useState(live.link);
  useEffect(() => live.linkChanged.on(set), []);
  return s;
}
