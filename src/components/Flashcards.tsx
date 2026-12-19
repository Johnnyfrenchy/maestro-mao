// Révision espacée : cartes dues d'abord, puis quelques nouvelles. Espace = voir la réponse, 1-4 = noter.
import { useEffect, useMemo, useState } from 'preact/hooks';
import { cardById } from '../content/index';
import { dueIds, newIds, review, Rating } from '../core/srs';
import { addXp } from '../core/progress';
import { usePracticeTimer } from '../core/practiceTimer';
import { Check, Eye, PartyPopper } from 'lucide-preact';
import { Markdown } from './Markdown';
import { TaskCard } from './TaskCard';
import './flashcards.css';

type Grade = typeof Rating.Again | typeof Rating.Hard | typeof Rating.Good | typeof Rating.Easy;

const GRADES: { rating: Grade; label: string; cls: string }[] = [
  { rating: Rating.Again, label: 'À revoir', cls: 'again' },
  { rating: Rating.Hard, label: 'Difficile', cls: 'hard' },
  { rating: Rating.Good, label: 'Bien', cls: 'good' },
  { rating: Rating.Easy, label: 'Facile', cls: 'easy' },
];

export function Flashcards({ cardIds, allowNew = 0, title, onDone }: { cardIds: string[]; allowNew?: number; title?: string; onDone?: () => void }) {
  usePracticeTimer();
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

  const answer = (rating: Grade, force = false) => {
    if (finished || (!shown && !force)) return;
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
      if (cardById(queue[i])?.task) return;
      if (e.key === ' ' || e.code === 'Space') {
        if (t && t.tagName === 'BUTTON') return;
        e.preventDefault();
        setShown(true);
      } else if (shown) {
        // En AZERTY, e.key vaut & é " ' sans Maj : on lit la position physique de la touche.
        const m = /^(?:Digit|Numpad)([1-4])$/.exec(e.code);
        if (m) answer(GRADES[Number(m[1]) - 1].rating);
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
        <PartyPopper size={44} color="var(--gold-dark)" class="pop" />
        <h3>Révision terminée</h3>
        <p>{total} carte{total > 1 ? 's' : ''} revue{total > 1 ? 's' : ''}, {good} bien retenue{good > 1 ? 's' : ''}. +{total * 2} XP.</p>
        <div class="row fc-stats">
          {GRADES.map((g) => <span key={g.cls} class={`chip fc-${g.cls}`}>{g.label} : {counts[g.rating] ?? 0}</span>)}
        </div>
        {onDone && <button class="btn btn-ok btn-lg" onClick={onDone}><Check size={18} strokeWidth={3} /> Terminer</button>}
      </div>
    );
  }

  const card = cardById(queue[i])!;
  if (card.task) {
    return (
      <div class="card fc-card">
        <div class="row fc-head">
          <strong>{title ?? 'Révision'}</strong>
          <span class="muted small" style={{ marginLeft: 'auto' }}>{i + 1} / {total}</span>
        </div>
        <div class="progress"><div style={{ width: `${(i / total) * 100}%` }} /></div>
        <TaskCard key={i} card={card} onGraded={(g) => answer(g, true)} />
      </div>
    );
  }
  return (
    <div class="card fc-card">
      <div class="row fc-head">
        <strong>{title ?? 'Révision'}</strong>
        <span class="muted small" style={{ marginLeft: 'auto' }}>{i + 1} / {total}</span>
      </div>
      <div class="progress"><div style={{ width: `${(i / total) * 100}%` }} /></div>
      <div class="fc-scene">
        <div
          key={i}
          class={`fc-flip ${shown ? 'shown' : ''}`}
          role="button"
          tabIndex={0}
          aria-label={shown ? 'Réponse affichée' : 'Retourner la carte pour voir la réponse'}
          onClick={() => setShown(true)}
          onKeyDown={(e) => { if (e.key === 'Enter') setShown(true); }}
        >
          <div class="fc-side fc-front">
            <Markdown text={card.front} />
            <span class="fc-hint">Clique ou appuie sur Espace pour retourner</span>
          </div>
          <div class="fc-side fc-back" aria-hidden={!shown}>
            <Markdown text={card.back} />
            {card.note && <div class="muted small"><Markdown text={card.note} /></div>}
          </div>
        </div>
      </div>
      {!shown ? (
        <button class="btn btn-primary btn-lg" onClick={() => setShown(true)}><Eye size={20} /> Voir la réponse <span class="small">(Espace)</span></button>
      ) : (
        <div class="fc-grades rise">
          {GRADES.map((g, n) => (
            <button key={g.cls} class={`btn fc-grade fc-${g.cls}`} onClick={() => answer(g.rating)}>{g.label}<span class="small">touche {n + 1}</span></button>
          ))}
        </div>
      )}
    </div>
  );
}
