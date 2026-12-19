import { describe, expect, it, vi } from 'vitest';
vi.mock('./midi', () => ({ midi: { events: { on: () => () => {} } } }));
vi.mock('./progress', () => ({ logPractice: () => {} }));
import { PracticeMeter } from './practiceTimer';

/** Simule `seconds` secondes avec un tick toutes les 5 s. */
function run(m: PracticeMeter, from: number, seconds: number, visible: boolean, activityAt: (t: number) => number) {
  let total = 0;
  for (let t = from; t <= from + seconds * 1000; t += 5000) total += m.tick(t, visible, activityAt(t));
  return total;
}

describe('PracticeMeter', () => {
  it('compte une minute par minute d’activité continue', () => {
    const m = new PracticeMeter();
    expect(run(m, 0, 125, true, (t) => t)).toBe(2);
  });
  it('ne compte rien quand l’onglet est caché', () => {
    const m = new PracticeMeter();
    expect(run(m, 0, 600, false, (t) => t)).toBe(0);
  });
  it('arrête de compter après 60 s sans interaction (leçon laissée ouverte)', () => {
    const m = new PracticeMeter();
    // dernière activité à t=0, puis plus rien pendant 2 h
    expect(run(m, 0, 7200, true, () => 0)).toBe(1);
  });
  it('drain arrondit le reste et garantit 1 minute si demandé', () => {
    const m = new PracticeMeter();
    run(m, 0, 40, true, (t) => t);
    expect(m.drain()).toBe(1);
    const n = new PracticeMeter();
    run(n, 0, 15, true, (t) => t);
    expect(n.drain()).toBe(0);
    const o = new PracticeMeter();
    run(o, 0, 15, true, (t) => t);
    expect(o.drain(true)).toBe(1);
  });
});
