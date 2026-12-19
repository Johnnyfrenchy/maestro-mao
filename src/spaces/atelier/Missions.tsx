import { usePracticeTimer } from '../../core/practiceTimer';
import { useState } from 'preact/hooks';
import confetti from 'canvas-confetti';
import { ArrowLeft, Check, Clock, Flag, Gem, Lock, Sparkles, Star } from 'lucide-preact';
import { MISSIONS, STYLE_REGIONS } from '../../content';
import type { Mission } from '../../content';
import { complete, isDone } from '../../core/progress';
import { navigate } from '../../router';
import { COMPOSE_STYLE, preselectStyle, regionDone, regionLook } from './styleMeta';

const KEY = 'maestro.missions';
interface Saved { checks: Record<string, boolean[]>; notes: Record<string, string> }
const load = (): Saved => {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (v && typeof v === 'object') return { checks: v.checks ?? {}, notes: v.notes ?? {} }; } catch { /* ignore */ }
  return { checks: {}, notes: {} };
};
const save = (s: Saved) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ } };

const regionOf = (m: Mission) => STYLE_REGIONS.find((c) => c.id === m.style);
const looks = (m: Mission) => (regionOf(m) ? regionLook(m.style) : { color: 'var(--atelier)', Icon: Sparkles });
const styleLabel = (m: Mission) => regionOf(m)?.title ?? 'Atelier Suno / AIVA';
const recommended = (m: Mission) => m.imposed && !isDone(m.id) && !!regionOf(m) && regionDone(m.style) >= (regionOf(m)?.lessons.length ?? 99);

export function MissionList() {
  const done = MISSIONS.filter((m) => isDone(m.id)).length;
  return (
    <div class="grid">
      <p class="muted" style={{ margin: 0 }}><strong>{done}</strong> / {MISSIONS.length} missions accomplies. Les missions « imposées » ont un objectif pédagogique précis ; les « libres » te laissent choisir tes couleurs.</p>
      <div class="mission-grid">
        {MISSIONS.map((m) => {
          const { color, Icon } = looks(m);
          const ok = isDone(m.id);
          const region = regionOf(m);
          return (
            <button key={m.id} class={`mission-card ${ok ? 'done' : ''}`} style={{ '--c': color } as never} onClick={() => navigate(`/atelier/mission/${m.id}`)}>
              <span class="mission-top">
                <span class="style-ico"><Icon size={22} strokeWidth={2.4} /></span>
                <span class={`chip ${m.imposed ? 'gold' : 'soft'}`}>{m.imposed ? 'Imposée' : 'Libre'}</span>
                {ok && <span class="chip ok-chip"><Check size={14} strokeWidth={3} /> Accomplie</span>}
                {recommended(m) && <span class="chip rec-chip"><Star size={13} fill="currentColor" /> Recommandée</span>}
              </span>
              <strong>{m.title}</strong>
              <span class="style-desc">{styleLabel(m)}{m.imposed && region && !recommended(m) && !ok ? ` · idéale après cette région` : ''}</span>
              <span class="mission-meta small">
                <span><Clock size={15} /> {m.minutes} min</span>
                <span class="gold"><Gem size={15} fill="currentColor" /> {m.xp} XP</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function MissionDetail({ id }: { id: string }) {
  usePracticeTimer();
  const m = MISSIONS.find((x) => x.id === id);
  const [saved, setSaved] = useState<Saved>(load);
  const [, force] = useState(0);
  if (!m) return <div class="card"><p>Cette mission n'existe pas.</p><button class="btn" onClick={() => navigate('/atelier/missions')}><ArrowLeft size={16} /> Retour</button></div>;
  const { color, Icon } = looks(m);
  const checks = saved.checks[m.id] ?? [];
  const ok = isDone(m.id);
  const region = regionOf(m);
  const update = (next: Saved) => { setSaved(next); save(next); };
  const toggle = (i: number) => {
    const arr = m.constraints.map((_, k) => !!checks[k]);
    arr[i] = !arr[i];
    update({ ...saved, checks: { ...saved.checks, [m.id]: arr } });
  };
  const finish = () => {
    complete(m.id, m.xp);
    force((n) => n + 1);
    const colors = ['#9b5cff', '#ff9f1c', '#1db57a', '#3b7de8', '#e0559a'];
    confetti({ particleCount: 120, spread: 85, origin: { y: 0.6 }, colors });
    setTimeout(() => confetti({ particleCount: 60, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors }), 200);
    setTimeout(() => confetti({ particleCount: 60, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors }), 300);
  };
  const openAtelier = () => { preselectStyle(m.style); navigate('/atelier'); };
  const nbChecked = m.constraints.filter((_, i) => checks[i]).length;

  return (
    <div class="grid mission-detail" style={{ '--c': color } as never}>
      <div class="row"><button class="btn btn-ghost" onClick={() => navigate('/atelier/missions')}><ArrowLeft size={16} /> Missions</button></div>
      <section class="card grid">
        <div class="mission-top">
          <span class="style-ico"><Icon size={22} strokeWidth={2.4} /></span>
          <span class={`chip ${m.imposed ? 'gold' : 'soft'}`}>{m.imposed ? 'Imposée' : 'Libre'}</span>
          <span class="chip soft">{styleLabel(m)}</span>
          <span class="mission-meta small"><span><Clock size={15} /> {m.minutes} min</span><span class="gold"><Gem size={15} fill="currentColor" /> {m.xp} XP</span></span>
        </div>
        <h2 style={{ margin: 0 }}>{m.title}</h2>
        <p style={{ margin: 0 }}>{m.brief}</p>
        {region && m.imposed && !ok && regionDone(m.style) < region.lessons.length && (
          <p class="muted small" style={{ margin: 0 }}><Flag size={14} /> Mission idéale après la région « {region.title} » ({regionDone(m.style)}/{region.lessons.length}).</p>
        )}
      </section>

      <section class="card">
        <h3 style={{ marginTop: 0 }}>Contraintes <span class="muted small">({nbChecked}/{m.constraints.length})</span></h3>
        <ul class="check-list">
          {m.constraints.map((c, i) => (
            <li key={i}>
              <label class={`check-item ${checks[i] ? 'on' : ''}`}>
                <input type="checkbox" checked={!!checks[i]} onChange={() => toggle(i)} />
                <span class="check-box">{checks[i] && <Check size={16} strokeWidth={4} />}</span>
                <span>{c}</span>
              </label>
            </li>
          ))}
        </ul>
      </section>

      <section class="card">
        <h3 style={{ marginTop: 0 }}>Ton journal</h3>
        <textarea class="mission-notes" rows={5} placeholder="Idées, tempo choisi, ce qui a marché ou pas…" value={saved.notes[m.id] ?? ''}
          onInput={(e) => update({ ...saved, notes: { ...saved.notes, [m.id]: (e.currentTarget as HTMLTextAreaElement).value } })} />
      </section>

      <div class="row">
        {COMPOSE_STYLE[m.style] && <button class="btn btn-atelier" onClick={openAtelier}><Sparkles size={16} /> Ouvrir l'Atelier dans ce style</button>}
        {!COMPOSE_STYLE[m.style] && <button class="btn" onClick={() => { preselectStyle(m.style); navigate('/atelier'); }}><Sparkles size={16} /> Ouvrir l'Atelier</button>}
        {ok
          ? <span class="chip ok-chip"><Check size={14} strokeWidth={3} /> Mission accomplie</span>
          : <button class="btn btn-ok" onClick={finish}><Check size={16} strokeWidth={3} /> Mission accomplie</button>}
        {!ok && nbChecked < m.constraints.length && <span class="muted small"><Lock size={13} /> Les contraintes ne sont pas toutes cochées, mais c'est toi qui décides.</span>}
      </div>
    </div>
  );
}
