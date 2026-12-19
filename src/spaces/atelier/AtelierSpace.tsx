import { Compass, Flag, LifeBuoy, Sparkles, Wand2 } from 'lucide-preact';
import { findLesson } from '../../content';
import { LessonPlayer } from '../../components/LessonPlayer';
import { Hero } from '../../components/Hero';
import { useAppState } from '../../core/hooks';
import { navigate } from '../../router';
import { Composer } from './Atelier';
import { StyleLands, StyleRegion } from './StyleLands';
import { MissionDetail, MissionList } from './Missions';
import { CoupDePouce } from './CoupDePouce';
import './atelier.css';

export function AtelierSpace({ route }: { route: string[] }) {
  useAppState();
  if (route[0] === 'lecon' && route[1]) {
    const found = findLesson(route[1]);
    if (found) return <LessonPlayer key={found.lesson.id} lesson={found.lesson} onExit={() => navigate(found.chapter.id.startsWith('st-') ? `/atelier/style/${found.chapter.id}` : '/atelier/styles')} />;
  }
  if (route[0] === 'style' && route[1]) return <StyleRegion chapterId={route[1]} />;
  if (route[0] === 'mission' && route[1]) return <MissionDetail id={route[1]} />;

  const tab = route[0] === 'styles' ? 'styles' : route[0] === 'missions' ? 'missions' : route[0] === 'pouce' ? 'pouce' : 'composer';
  return (
    <div class="grid">
      <Hero kind="atelier" Icon={Sparkles} title="Atelier">
        {tab === 'composer' ? "Choisis une ambiance, lance le dé : l'Atelier te propose des accords, une basse et une idée de mélodie. Rien n'est noté, tout est à toi."
          : tab === 'styles' ? 'Six terres de styles à explorer : décrypte un genre, puis recrée-le dans Live.'
          : tab === 'pouce' ? 'Bloqué devant Live ? Tire une stratégie de compositeur et un geste concret à faire tout de suite.'
          : 'De vrais petits projets de compositeur, avec un brief et des contraintes. À toi de jouer.'}
      </Hero>
      <div class="row chips-atelier" role="tablist">
        <button role="tab" aria-selected={tab === 'composer'} class={`chip ${tab === 'composer' ? 'selected' : ''}`} onClick={() => navigate('/atelier')}><Wand2 size={16} /> Composer</button>
        <button role="tab" aria-selected={tab === 'styles'} class={`chip ${tab === 'styles' ? 'selected' : ''}`} onClick={() => navigate('/atelier/styles')}><Compass size={16} /> Terres de styles</button>
        <button role="tab" aria-selected={tab === 'missions'} class={`chip ${tab === 'missions' ? 'selected' : ''}`} onClick={() => navigate('/atelier/missions')}><Flag size={16} /> Missions</button>
        <button role="tab" aria-selected={tab === 'pouce'} class={`chip ${tab === 'pouce' ? 'selected' : ''}`} onClick={() => navigate('/atelier/pouce')}><LifeBuoy size={16} /> Coup de pouce</button>
      </div>
      {tab === 'composer' ? <Composer /> : tab === 'styles' ? <StyleLands /> : tab === 'pouce' ? <CoupDePouce /> : <MissionList />}
    </div>
  );
}
