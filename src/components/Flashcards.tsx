// Révision espacée : cartes dues d'abord, puis quelques nouvelles. Espace = voir la réponse, 1-4 = noter.
import { useEffect, useMemo, useState } from 'preact/hooks';
import { cardById } from '../content/index';
import { dueIds, newIds, review, Rating } from '../core/srs';
import { addXp } from '../core/progress';
import { Markdown } from './Markdown';
import './flashcards.css';

type Grade = typeof Rating.Again | typeof Rating.Hard | typeof Rating.Good | typeof Rating.Easy;

const GRADES: { rating: Grade; label: string; cls: string }[] = [
  { rating: Rating.Again, label: 'À revoir', cls: 'again' },
  { rating: Rating.Hard, label: 'Difficile', cls: 'hard' },
  { rating: Rating.Good, label: 'Bien', cls: 'good' },
  { rating: Rating.Easy, label: 'Facile', cls: 'easy' },
];

export function Flashcards({ cardIds, allowNew = 0, title, onDone }: { cardIds: string[]; allowNew?: number; title?: string; onDone?: () => void }) {
  const queue = useMemo(() => {
    const due = dueIds(cardIds);
    const fresh = allowNew > 0 ? newIds(cardIds).slice(0, allowNew) : [];
    return [...due, ...fresh].filter((id) => cardById(id));
  }, [cardIds.join('|'), allowNew]);
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const [counts, setCounts] = useState<Record<number, number>>({});
  const total = queue.length;
  const finished = i >= total;

  const answer = (rating: Grade) => {
    if (finished || !shown) return;
    review(queue[i], rating);
    addXp(2);
    setCounts((c) => ({ ...c, [rating]: (c[rating] ?? 0) + 1 }));
    setShown(false);
    setI(i + 1);
  };

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      if (finished) return;
      if (e.key === ' ' || e.code === 'Space') {
        if (t && t.tagName === 'BUTTON') return;
        e.preventDefault();
        setShown(true);
      } else if (shown && e.key >= '1' && e.key <= '4') {
        answer(GRADES[Number(e.key) - 1].rating);
      }
    };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  });

  if (total === 0) {
    return (
      <div class="card fc-card">
        {title && <h2>{title}</h2>}
        <p>Rien à réviser pour l'instant. Reviens plus tard, ou termine une leçon pour débloquer de nouvelles cartes.</p>
        {onDone && <button class="btn" onClick={onDone}>Fermer</button>}
      </div>
    );
  }

  if (finished) {
    const good = (counts[Rating.Good] ?? 0) + (counts[Rating.Easy] ?? 0);
    return (
      <div class="card fc-card fc-done">
        {title && <h2>{title}</h2>}
        <h3>Révision terminée</h3>
        <p>{total} carte{total > 1 ? 's' : ''} revue{total > 1 ? 's' : ''}, {good} bien retenue{good > 1 ? 's' : ''}. +{total * 2} XP.</p>
        <div class="row fc-stats">
          {GRADES.map((g) => <span key={g.cls} class={`chip fc-${g.cls}`}>{g.label} : {counts[g.rating] ?? 0}</span>)}
        </div>
        {onDone && <button class="btn btn-primary" onClick={onDone}>Terminer</button>}
      </div>
    );
  }

  const card = cardById(queue[i])!;
  return (
    <div class="card fc-card">
      <div class="row fc-head">
        <strong>{title ?? 'Révision'}</strong>
        <span class="muted small" style={{ marginLeft: 'auto' }}>{i + 1} / {total}</span>
      </div>
      <div class="progress"><div style={{ width: `${(i / total) * 100}%` }} /></div>
      <div class="fc-face">
        <div class="fc-front"><Markdown text={card.front} /></div>
        {shown && (
          <div class="fc-back">
            <Markdown text={card.back} />
            {card.note && <div class="muted small"><Markdown text={card.note} /></div>}
          </div>
        )}
      </div>
      {!shown ? (
        <button class="btn btn-primary" onClick={() => setShown(true)}>Voir la réponse <span class="small">(Espace)</span></button>
      ) : (
        <div class="fc-grades">
          {GRADES.map((g, n) => (
            <button key={g.cls} class={`btn fc-grade fc-${g.cls}`} onClick={() => answer(g.rating)}>{g.label}<span class="small"> ({n + 1})</span></button>
          ))}
        </div>
      )}
    </div>
  );
}
