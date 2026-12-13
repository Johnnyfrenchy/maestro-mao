import { ArrowLeft, Lock } from 'lucide-preact';
import { STYLE_REGIONS } from '../../content';
import { LessonPath } from '../../components/LessonPath';
import { isDone } from '../../core/progress';
import { navigate } from '../../router';
import { regionDone, regionLook, regionsUnlocked } from './styleMeta';

export const LOCK_MSG = "Débloquée après la leçon 4 d'Harmonie (Clavier & théorie)";

export function StyleLands() {
  const open = regionsUnlocked();
  return (
    <div class="grid">
      <div class="region-grid">
        {STYLE_REGIONS.map((ch) => {
          const { color, Icon } = regionLook(ch.id);
          const done = regionDone(ch.id);
          const total = ch.lessons.length;
          return (
            <div key={ch.id} class={`region-card ${open ? '' : 'locked'}`} style={{ '--c': color } as never}>
              <button class="region-main" onClick={() => navigate(`/atelier/style/${ch.id}`)} disabled={!open} aria-label={`${ch.title}, ${done} sur ${total}${open ? '' : ', verrouillée'}`}>
                <span class="region-ico">{open ? <Icon size={30} strokeWidth={2.3} /> : <Lock size={28} strokeWidth={2.4} />}</span>
                <strong>{ch.title}</strong>
                <span class="region-sub">{ch.subtitle}</span>
                <span class="region-prog">
                  <span class="region-bar"><i style={{ width: `${(done / total) * 100}%` }} /></span>
                  <b>{done}/{total}</b>
                </span>
              </button>
              {!open && (
                <div class="region-lock small">
                  <Lock size={14} /> {LOCK_MSG}
                  <a class="region-explore" href={`#/atelier/style/${ch.id}`}>Explorer quand même</a>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function StyleRegion({ chapterId }: { chapterId: string }) {
  const ch = STYLE_REGIONS.find((c) => c.id === chapterId);
  if (!ch) return <div class="card"><p>Cette région n'existe pas.</p><button class="btn" onClick={() => navigate('/atelier/styles')}><ArrowLeft size={16} /> Retour</button></div>;
  const { color } = regionLook(ch.id);
  const unlocked = new Set<string>();
  const current = new Set<string>();
  let found = false;
  ch.lessons.forEach((l, i) => {
    if (i === 0 || isDone(ch.lessons[i - 1].id)) {
      unlocked.add(l.id);
      if (!isDone(l.id) && !found) { current.add(l.id); found = true; }
    }
  });
  return (
    <div class="grid">
      <div class="row">
        <button class="btn btn-ghost" onClick={() => navigate('/atelier/styles')}><ArrowLeft size={16} /> Terres de styles</button>
        {!regionsUnlocked() && <span class="chip soft"><Lock size={14} /> {LOCK_MSG}</span>}
      </div>
      <LessonPath space="atelier" route="atelier" color={color} chapters={[ch]} unlocked={(id) => unlocked.has(id)} currentIds={current} />
    </div>
  );
}
