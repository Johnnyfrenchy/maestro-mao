import { useState } from 'preact/hooks';
import { LifeBuoy, RefreshCw, BookOpen } from 'lucide-preact';
import { drawStrategy, STAGE_LABEL, strategiesFor, type Stage, type Strategy } from '../../content/strategies';
import { findLesson } from '../../content';
import { navigate } from '../../router';

const STAGES: Stage[] = ['commencer', 'avancer', 'finir'];

/** Une stratégie tirée au hasard selon l'endroit où l'on bloque (d'après « Making Music » de D. DeSantis). */
export function CoupDePouce() {
  const [stage, setStage] = useState<Stage | null>(null);
  const [card, setCard] = useState<Strategy | null>(null);
  const draw = (s: Stage) => { setStage(s); setCard(drawStrategy(s, card?.id)); };
  const lesson = card?.lesson ? findLesson(card.lesson) : null;
  return (
    <div class="grid">
      <div class="card grid">
        <h2 style={{ margin: 0 }}><LifeBuoy size={20} /> Où est-ce que ça coince ?</h2>
        <p class="muted" style={{ margin: 0 }}>Choisis ton blocage : Maestro te tire une stratégie et un geste à faire tout de suite dans Live.</p>
        <div class="row">
          {STAGES.map((s) => (
            <button key={s} class={`btn ${stage === s ? 'btn-atelier' : ''}`} onClick={() => draw(s)}>{STAGE_LABEL[s].ask}</button>
          ))}
        </div>
      </div>
      {card && stage && (
        <div class="card grid" aria-live="polite">
          <span class="chip" style={{ justifySelf: 'start' }}>{STAGE_LABEL[stage].title}</span>
          <h2 style={{ margin: 0 }}>{card.title}</h2>
          <p style={{ margin: 0 }}>{card.idea}</p>
          <p style={{ margin: 0 }}><strong>Dans Live, maintenant :</strong> {card.inLive}</p>
          <div class="row">
            <button class="btn" onClick={() => draw(stage)}><RefreshCw size={16} /> Une autre</button>
            {lesson && <button class="btn" onClick={() => navigate(`/ableton/lecon/${lesson.lesson.id}`)}><BookOpen size={16} /> Leçon : {lesson.lesson.title}</button>}
          </div>
        </div>
      )}
      <details class="card">
        <summary><strong>Toutes les stratégies</strong></summary>
        {STAGES.map((s) => (
          <div key={s}>
            <h3>{STAGE_LABEL[s].title}</h3>
            <ul>{strategiesFor(s).map((x) => <li key={x.id}><strong>{x.title}.</strong> {x.idea}</li>)}</ul>
          </div>
        ))}
        <p class="muted small">Idées tirées de <em>Making Music</em> de Dennis DeSantis (Ableton), reformulées et adaptées à Live 12.</p>
      </details>
    </div>
  );
}
