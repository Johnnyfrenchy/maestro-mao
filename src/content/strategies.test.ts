import { describe, expect, it } from 'vitest';
import { STRATEGIES, drawStrategy, strategiesFor } from './strategies';
import { findLesson } from './index';

describe('stratégies Coup de pouce', () => {
  it('ids uniques et leçons existantes', () => {
    const ids = STRATEGIES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of STRATEGIES) if (s.lesson) expect(findLesson(s.lesson), s.id).not.toBeNull();
  });
  it('au moins 8 stratégies par étape', () => {
    for (const st of ['commencer', 'avancer', 'finir'] as const) expect(strategiesFor(st).length).toBeGreaterThanOrEqual(8);
  });
  it('ne retire pas deux fois la même carte de suite', () => {
    const first = drawStrategy('finir', undefined, () => 0);
    expect(drawStrategy('finir', first.id, () => 0).id).not.toBe(first.id);
  });
});
