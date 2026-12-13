import { useState } from 'preact/hooks';
import { chaptersOf, findLesson, CARDS } from '../../content/index';
import { isDone } from '../../core/progress';
import { navigate } from '../../router';
import { LessonPlayer } from '../../components/LessonPlayer';
import { Flashcards } from '../../components/Flashcards';
import { Markdown } from '../../components/Markdown';
import { useAppState } from '../../core/hooks';
import './ableton.css';

const DECK_LABEL: Record<string, string> = { raccourcis: 'Raccourcis', launchkey: 'Launchkey' };

function Path() {
  const chapters = chaptersOf('ableton');
  return (
    <div class="grid">
      {chapters.map((ch) => (
        <section key={ch.id} class="grid">
          <div>
            <h2>{ch.title}</h2>
            <p class="muted">{ch.subtitle}</p>
          </div>
          <div class="ab-path">
            {ch.lessons.map((l, i) => {
              const done = isDone(l.id);
              const unlocked = i === 0 || isDone(ch.lessons[i - 1].id);
              const state = done ? 'done' : unlocked ? 'open' : 'locked';
              return (
                <div key={l.id} class={`card ab-lesson ${state}`}>
                  <div class="ab-num">{done ? '✓' : i + 1}</div>
                  <div class="ab-body">
                    <h3>{l.title}</h3>
                    <p class="muted small">{l.summary}</p>
                    <div class="row small muted">
                      <span>{l.minutes} min</span><span>{l.xp} XP</span>
                      <span>{done ? 'Terminée' : unlocked ? 'À faire' : 'Verrouillée'}</span>
                    </div>
                  </div>
                  <button class={`btn ${unlocked && !done ? 'btn-primary' : ''}`} disabled={!unlocked} onClick={() => navigate(`/ableton/lecon/${l.id}`)}>
                    {done ? 'Revoir' : 'Ouvrir'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

function Shortcuts() {
  const cards = CARDS.filter((c) => c.deck === 'raccourcis' || c.deck === 'launchkey');
  const ids = cards.map((c) => c.id);
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();
  const shown = needle ? cards.filter((c) => (c.front + ' ' + c.back + ' ' + (c.note ?? '')).toLowerCase().includes(needle)) : cards;
  return (
    <div class="grid">
      <Flashcards cardIds={ids} allowNew={10} title="Révision des raccourcis" />
      <div class="card grid">
        <div class="row">
          <h2 style={{ margin: 0 }}>Tous les raccourcis</h2>
          <input class="ab-search" type="search" placeholder="Rechercher (ex. dupliquer, Tab, piste)" value={q} onInput={(e) => setQ((e.currentTarget as HTMLInputElement).value)} />
        </div>
        {shown.length === 0 && <p class="muted">Aucun résultat.</p>}
        <table class="ab-table">
          <tbody>
            {shown.map((c) => (
              <tr key={c.id}>
                <td><Markdown text={c.front} />{c.note && <div class="muted small"><Markdown text={c.note} /></div>}</td>
                <td class="ab-key"><Markdown text={c.back} /></td>
                <td><span class="chip">{DECK_LABEL[c.deck]}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AbletonSpace({ route }: { route: string[] }) {
  useAppState();
  if (route[0] === 'lecon' && route[1]) {
    const found = findLesson(route[1]);
    if (found) return <LessonPlayer key={found.lesson.id} lesson={found.lesson} onExit={() => navigate('/ableton')} />;
  }
  const tab = route[0] === 'raccourcis' ? 'raccourcis' : 'parcours';
  return (
    <div class="grid">
      <header class="ab-header">
        <h1>Ableton & Live</h1>
        <p>Apprivoise Live 12 pas à pas. Pas de panique, on y va tranquille.</p>
      </header>
      <div class="row">
        <button class={`chip ${tab === 'parcours' ? 'selected' : ''}`} onClick={() => navigate('/ableton')}>Parcours</button>
        <button class={`chip ${tab === 'raccourcis' ? 'selected' : ''}`} onClick={() => navigate('/ableton/raccourcis')}>Raccourcis</button>
      </div>
      {tab === 'parcours' ? <Path /> : <Shortcuts />}
    </div>
  );
}
