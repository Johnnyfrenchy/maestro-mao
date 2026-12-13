// Carte de l'aventure en SVG : territoires, chemins de leçons, rangs, régions « styles » à venir.
import { CHAPTERS } from '../../content';
import type { Rank } from '../../core/progress';
import { rankFor } from '../../core/progress';
import type { SpaceId } from '../../content/types';

const W = 1000;
const PER_ROW = 16;
const STEP = 54;
const TERRITORIES: { space: SpaceId; name: string; color: string; route: string }[] = [
  { space: 'ableton', name: 'Ableton & Live', color: 'var(--ableton)', route: 'ableton' },
  { space: 'clavier', name: 'Clavier & théorie', color: 'var(--keys)', route: 'clavier' },
  { space: 'atelier', name: 'Atelier', color: 'var(--atelier)', route: 'atelier' },
];
const STYLES = ['Cinématique et trailer', 'Électro orchestrale', 'Électro et house', 'Glitch-hop', 'Jazz fusion', 'Indie pop'];

function Lock({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x - 8} ${y - 10})`} fill="none" stroke="#8a90a8" stroke-width="2" stroke-linecap="round">
      <rect x="1" y="9" width="14" height="10" rx="2" fill="#c9cde0" />
      <path d="M4 9V6a4 4 0 0 1 8 0v3" />
    </g>
  );
}

export function AdventureMap({ xp, completed, ranks }: { xp: number; completed: Record<string, string>; ranks: Rank[] }) {
  let y = 10;
  const blocks: preact.JSX.Element[] = [];

  for (const t of TERRITORIES) {
    const chapters = CHAPTERS.filter((c) => c.space === t.space);
    const top = y;
    let cy = y + 40;
    const nodes: preact.JSX.Element[] = [];
    if (!chapters.some((c) => c.lessons.length)) {
      nodes.push(
        <g key="empty">
          <circle cx={50} cy={cy + 8} r={14} fill="#e6e8f0" stroke="#c9cde0" stroke-width="2" />
          <text x={76} y={cy + 13} class="map-sub">{t.space === 'atelier' ? 'Arrive en V2 : composition libre assistée' : 'Les premières leçons arrivent'}</text>
        </g>,
      );
      cy += 40;
    }
    let prevDone = true;
    for (const ch of chapters) {
      if (!ch.lessons.length) continue;
      nodes.push(<text key={`t-${ch.id}`} x={36} y={cy + 4} class="map-chapter">{ch.title}</text>);
      cy += 20;
      const rows = Math.ceil(ch.lessons.length / PER_ROW);
      ch.lessons.forEach((l, i) => {
        const row = Math.floor(i / PER_ROW);
        const col = i % PER_ROW;
        const px = 50 + (row % 2 ? PER_ROW - 1 - col : col) * STEP;
        const py = cy + row * 46 + 14;
        const done = !!completed[l.id];
        const open = done || prevDone;
        prevDone = done;
        const fill = done ? t.color : open ? '#fff' : '#e6e8f0';
        const stroke = done || open ? t.color : '#c9cde0';
        nodes.push(
          <a key={l.id} href={`#/${t.route}/lecon/${l.id}`} class="map-node">
            <title>{`${l.title} (${l.minutes} min)${done ? ' · fait' : ''}`}</title>
            <circle cx={px} cy={py} r={15} fill={fill} stroke={stroke} stroke-width="3" />
            {done ? (
              <path d={`M${px - 6} ${py} l4 4 l8 -8`} fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
            ) : (
              <text x={px} y={py + 4} text-anchor="middle" class="map-num" fill={open ? t.color : '#9aa0b8'}>{i + 1}</text>
            )}
          </a>,
        );
      });
      cy += rows * 46 + 14;
    }
    const h = cy - top + 8;
    blocks.push(
      <g key={t.space}>
        <rect x={10} y={top} width={W - 20} height={h} rx={18} fill={t.color} fill-opacity="0.08" stroke={t.color} stroke-opacity="0.35" />
        <text x={30} y={top + 28} class="map-territory" fill={t.color}>{t.name}</text>
        {nodes}
      </g>,
    );
    y = top + h + 18;
  }

  // Chemin principal des rangs
  const rank = rankFor(xp);
  const rTop = y;
  const pts = ranks.map((r, i) => ({ r, x: 90 + i * 205, y: rTop + (i % 2 ? 110 : 60) }));
  const path = pts.map((p, i) => `${i ? 'S' : 'M'}${i ? `${(pts[i - 1].x + p.x) / 2} ${p.y + (i % 2 ? -40 : 40)},` : ''}${p.x} ${p.y}`).join(' ');
  blocks.push(
    <g key="ranks">
      <text x={20} y={rTop + 8} class="map-territory" fill="var(--text)">Le chemin des rangs</text>
      <path d={path} fill="none" stroke="#d3d6e8" stroke-width="6" stroke-dasharray="2 12" stroke-linecap="round" />
      {pts.map(({ r, x, y: py }) => {
        const reached = xp >= r.minXp;
        const current = r.id === rank.id;
        return (
          <g key={r.id}>
            {current && <circle cx={x} cy={py} r={34} fill="var(--accent)" fill-opacity="0.15" />}
            <circle cx={x} cy={py} r={current ? 24 : 18} fill={reached ? 'var(--accent)' : '#e6e8f0'} stroke={current ? '#2f2fb8' : reached ? 'var(--accent)' : '#c9cde0'} stroke-width="3" />
            {reached && <path d={`M${x - 6} ${py} l4 4 l8 -8`} fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />}
            <text x={x} y={py + (current ? 44 : 38)} text-anchor="middle" class={current ? 'map-rank current' : 'map-rank'}>{r.name}</text>
            <text x={x} y={py + (current ? 59 : 53)} text-anchor="middle" class="map-sub">{r.minXp} XP</text>
          </g>
        );
      })}
    </g>,
  );
  y = rTop + 190;

  // Régions « styles » V4
  blocks.push(
    <g key="styles">
      <text x={20} y={y + 6} class="map-territory" fill="var(--text)">Terres lointaines (V4)</text>
      {STYLES.map((s, i) => {
        const x = 10 + (i % 3) * 332;
        const py = y + 20 + Math.floor(i / 3) * 84;
        return (
          <g key={s}>
            <rect x={x} y={py} width={316} height={70} rx={14} fill="#eef0f6" stroke="#d3d6e8" stroke-dasharray="6 6" />
            <Lock x={x + 34} y={py + 35} />
            <text x={x + 62} y={py + 33} class="map-style">{s}</text>
            <text x={x + 62} y={py + 52} class="map-sub">bientôt</text>
          </g>
        );
      })}
    </g>,
  );
  y += 20 + 2 * 84 + 6;

  return (
    <svg class="adventure-map" viewBox={`0 0 ${W} ${y}`} role="img" aria-label="Carte de l'aventure">
      {blocks}
    </svg>
  );
}
