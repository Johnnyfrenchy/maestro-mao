import { useState } from 'preact/hooks';
import { chaptersOf, findLesson, CARDS } from '../../content/index';
import { isDone } from '../../core/progress';
import { navigate } from '../../router';
import { LessonPlayer } from '../../components/LessonPlayer';
import { LessonPath } from '../../components/LessonPath';
import { Hero } from '../../components/Hero';
import { AudioWaveform, Keyboard as KeyboardIcon, Route, Search } from 'lucide-preact';
import { Flashcards } from '../../components/Flashcards';
import { Markdown } from '../../components/Markdown';
import { useAppState } from '../../core/hooks';
import './ableton.css';

const DECK_LABEL: Record<string, string> = { raccourcis: 'Raccourcis', launchkey: 'Launchkey' };

function Path() {
  const chapters = chaptersOf('ableton');
  // Une leçon est ouverte si c'est la première du chapitre ou si la précédente est faite.
  const unlockedIds = new Set<string>();
  const currentIds = new Set<string>();
  for (const ch of chapters) {
    let found = false;
    ch.lessons.forEach((l, i) => {
      if (i === 0 || isDone(ch.lessons[i - 1].id)) {
        unlockedIds.add(l.id);
        if (!isDone(l.id) && !found) { currentIds.add(l.id); found = true; }
      }
    });
  }
  return <LessonPath space="ableton" route="ableton" chapters={chapters} unlocked={(id) => unlockedIds.has(id)} currentIds={currentIds} />;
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
          <label class="ab-searchbox"><Search size={16} /><input class="ab-search" type="search" placeholder="Rechercher (ex. dupliquer, Tab, piste)" value={q} onInput={(e) => setQ((e.currentTarget as HTMLInputElement).value)} /></label>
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
      <Hero kind="ableton" Icon={AudioWaveform} title="Ableton & Live">Apprivoise Live pas à pas. Pas de panique, on y va tranquille.</Hero>
      <div class="row chips-ableton" role="tablist">
        <button role="tab" aria-selected={tab === 'parcours'} class={`chip ${tab === 'parcours' ? 'selected' : ''}`} onClick={() => navigate('/ableton')}><Route size={16} /> Parcours</button>
        <button role="tab" aria-selected={tab === 'raccourcis'} class={`chip ${tab === 'raccourcis' ? 'selected' : ''}`} onClick={() => navigate('/ableton/raccourcis')}><KeyboardIcon size={16} /> Raccourcis</button>
      </div>
      {tab === 'parcours' ? <Path /> : <Shortcuts />}
    </div>
  );
}
