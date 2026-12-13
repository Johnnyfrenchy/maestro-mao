// Carte de l'aventure en SVG façon carte de jeu : territoires colorés, chemins pointillés,
// rangs en médailles, terres lointaines grisées et cadenassées.
import { CHAPTERS } from '../../content';
import type { Rank } from '../../core/progress';
import { rankFor } from '../../core/progress';
import type { SpaceId } from '../../content/types';

const W = 1000;
const PER_ROW = 16;
const STEP = 54;
const TERRITORIES: { space: SpaceId; name: string; color: string; dark: string; soft: string; ink: string; route: string }[] = [
  { space: 'ableton', name: 'Ableton & Live', color: 'var(--ableton)', dark: 'var(--ableton-dark)', soft: 'var(--ableton-soft)', ink: 'var(--ableton-ink)', route: 'ableton' },
  { space: 'clavier', name: 'Clavier & théorie', color: 'var(--keys)', dark: 'var(--keys-dark)', soft: 'var(--keys-soft)', ink: 'var(--keys-ink)', route: 'clavier' },
  { space: 'atelier', name: 'Atelier', color: 'var(--atelier)', dark: 'var(--atelier-dark)', soft: 'var(--atelier-soft)', ink: 'var(--atelier-ink)', route: 'atelier' },
];
const STYLES = ['Cinématique et trailer', 'Électro orchestrale', 'Électro et house', 'Glitch-hop', 'Jazz fusion', 'Indie pop'];

function Lock({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size}) translate(-8 -10)`} fill="none" stroke="#7d8099" stroke-width="2.2" stroke-linecap="round">
      <rect x="1" y="9" width="14" height="10" rx="2.5" fill="#b9bbd0" />
      <path d="M4 9V6a4 4 0 0 1 8 0v3" />
    </g>
  );
}

function starPath(cx: number, cy: number, R: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r : R;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join('L')}Z`;
}

export function AdventureMap({ xp, completed, ranks }: { xp: number; completed: Record<string, string>; ranks: Rank[] }) {
  let y = 10;
  const blocks: preact.JSX.Element[] = [];

  for (const t of TERRITORIES) {
    const chapters = CHAPTERS.filter((c) => c.space === t.space);
    const top = y;
    let cy = y + 62;
    const nodes: preact.JSX.Element[] = [];
    const paths: preact.JSX.Element[] = [];
    if (!chapters.some((c) => c.lessons.length)) {
      nodes.push(
        <g key="empty">
          <circle cx={52} cy={cy + 10} r={16} fill="#e3e4ef" stroke="#c6c8dc" stroke-width="3" stroke-dasharray="4 4" />
          <text x={80} y={cy + 15} class="map-sub">{t.space === 'atelier' ? 'Arrive en V2 : composition libre assistée' : 'Les premières leçons arrivent'}</text>
        </g>,
      );
      cy += 40;
    }
    let prevDone = true;
    let currentFound = false;
    for (const ch of chapters) {
      if (!ch.lessons.length) continue;
      nodes.push(<text key={`t-${ch.id}`} x={36} y={cy + 4} class="map-chapter">{ch.title.toUpperCase()}</text>);
      cy += 22;
      const rows = Math.ceil(ch.lessons.length / PER_ROW);
      const pts: [number, number][] = [];
      ch.lessons.forEach((l, i) => {
        const row = Math.floor(i / PER_ROW);
        const col = i % PER_ROW;
        pts.push([50 + (row % 2 ? PER_ROW - 1 - col : col) * STEP, cy + row * 50 + 16]);
      });
      paths.push(<polyline key={`p-${ch.id}`} points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={t.color} stroke-opacity=".45" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 11" />);
      ch.lessons.forEach((l, i) => {
        const [px, py] = pts[i];
        const done = !!completed[l.id];
        const open = done || prevDone;
        prevDone = done;
        const isCurrent = open && !done && !currentFound;
        if (isCurrent) currentFound = true;
        const fill = done ? t.color : open ? '#fff' : '#e3e4ef';
        const shade = done ? t.dark : open ? t.color : '#c1c3d8';
        nodes.push(
          <a key={l.id} href={`#/${t.route}/lecon/${l.id}`} class="map-node" aria-label={`${l.title}${done ? ' (faite)' : ''}`}>
            <title>{`${l.title} (${l.minutes} min)${done ? ' · fait' : ''}`}</title>
            {isCurrent && <circle class="map-pulse" cx={px} cy={py} r={16} fill="none" stroke={t.color} stroke-width="3" />}
            <g class="map-disc">
              <circle cx={px} cy={py + 4} r={16} fill={shade} />
              <circle cx={px} cy={py} r={16} fill={fill} stroke={open && !done ? t.color : 'none'} stroke-width="3" />
              {done ? (
                <path d={`M${px - 6} ${py} l4 4 l8 -8`} fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
              ) : open ? (
                <text x={px} y={py + 5} text-anchor="middle" class="map-num" fill={t.ink}>{i + 1}</text>
              ) : (
                <Lock x={px} y={py} size={0.7} />
              )}
            </g>
          </a>,
        );
      });
      cy += rows * 50 + 14;
    }
    const h = cy - top + 8;
    const gid = `g-${t.space}`;
    blocks.push(
      <g key={t.space}>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: t.soft }} />
            <stop offset="1" style={{ stopColor: 'var(--surface)' }} />
          </linearGradient>
        </defs>
        <rect x={10} y={top + 5} width={W - 20} height={h} rx={26} fill={t.color} fill-opacity=".35" />
        <rect x={10} y={top} width={W - 20} height={h} rx={26} fill={`url(#${gid})`} stroke={t.color} stroke-opacity=".55" stroke-width="2" />
        <circle cx={W - 60} cy={top + 40} r={60} fill={t.color} fill-opacity=".08" />
        <circle cx={W - 150} cy={top + h - 20} r={36} fill={t.color} fill-opacity=".07" />
        <text x={36} y={top + 34} class="map-territory" fill={t.ink}>{t.name}</text>
        {paths}
        {nodes}
      </g>,
    );
    y = top + h + 22;
  }

  // Chemin des rangs : médailles sur un chemin pointillé
  const rank = rankFor(xp);
  const rTop = y;
  const pts = ranks.map((r, i) => ({ r, x: 100 + i * 200, y: rTop + (i % 2 ? 100 : 56) }));
  const path = pts.map((p, i) => `${i ? 'S' : 'M'}${i ? `${(pts[i - 1].x + p.x) / 2} ${p.y + (i % 2 ? -40 : 40)},` : ''}${p.x} ${p.y}`).join(' ');
  blocks.push(
    <g key="ranks">
      <text x={20} y={rTop + 8} class="map-territory" fill="var(--text)">Le chemin des rangs</text>
      <path d={path} fill="none" stroke="#cfd0e6" stroke-width="7" stroke-dasharray="1 14" stroke-linecap="round" />
      {pts.map(({ r, x, y: py }) => {
        const reached = xp >= r.minXp;
        const current = r.id === rank.id;
        const R = current ? 27 : 21;
        return (
          <g key={r.id}>
            {current && <circle class="map-pulse" cx={x} cy={py} r={R} fill="none" stroke="var(--gold)" stroke-width="4" />}
            {reached && <path d={`M${x - 11} ${py + R - 6} l-6 22 l17 -7 l6 9 l0 -24z`} fill="var(--accent)" />}
            {reached && <path d={`M${x + 11} ${py + R - 6} l6 22 l-17 -7 l-6 9 l0 -24z`} fill="var(--accent-dark)" />}
            <circle cx={x} cy={py + 5} r={R} fill={reached ? 'var(--gold-dark)' : '#c1c3d8'} />
            <circle cx={x} cy={py} r={R} fill={reached ? 'var(--gold)' : '#e3e4ef'} stroke={reached ? '#ffd36b' : '#d2d4e6'} stroke-width="4" />
            {reached ? (
              <path d={starPath(x, py + 1, R * 0.58, R * 0.26)} fill="#fff" stroke="#fff" stroke-width="1.5" stroke-linejoin="round" />
            ) : (
              <Lock x={x} y={py} size={current ? 1 : 0.85} />
            )}
            <text x={x} y={py + R + (reached ? 38 : 22)} text-anchor="middle" class={current ? 'map-rank current' : 'map-rank'}>{r.name}</text>
            <text x={x} y={py + R + (reached ? 53 : 37)} text-anchor="middle" class="map-sub">{r.minXp} XP</text>
          </g>
        );
      })}
    </g>,
  );
  y = rTop + 205;

  // Terres lointaines (V4) : désaturées, cadenassées
  blocks.push(
    <g key="styles" class="map-far">
      <text x={20} y={y + 6} class="map-territory" fill="var(--text-2)">Terres lointaines (V4)</text>
      {STYLES.map((s, i) => {
        const x = 10 + (i % 3) * 332;
        const py = y + 22 + Math.floor(i / 3) * 84;
        return (
          <g key={s}>
            <rect x={x} y={py} width={316} height={70} rx={22} fill="#eceef6" stroke="#cfd1e4" stroke-width="2" stroke-dasharray="7 7" />
            <circle cx={x + 38} cy={py + 35} r={20} fill="#dcdeee" />
            <Lock x={x + 38} y={py + 35} />
            <text x={x + 70} y={py + 33} class="map-style">{s}</text>
            <text x={x + 70} y={py + 52} class="map-sub">bientôt</text>
          </g>
        );
      })}
    </g>,
  );
  y += 22 + 2 * 84 + 6;

  return (
    <svg class="adventure-map" viewBox={`0 0 ${W} ${y}`} role="img" aria-label="Carte de l'aventure">
      {blocks}
    </svg>
  );
}
