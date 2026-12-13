// Bandeau « héros » d'un espace : dégradé de la couleur de l'espace, grande illustration SVG décorative, texte blanc.
import type { ComponentChildren } from 'preact';
import type { LucideIcon } from 'lucide-preact';

export type HeroKind = 'ableton' | 'keys' | 'atelier';

function Deco({ kind }: { kind: HeroKind }) {
  if (kind === 'ableton') {
    return (
      <svg class="hero-deco" viewBox="0 0 400 200" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
        <circle cx="330" cy="40" r="90" fill="#fff" fill-opacity=".10" />
        <circle cx="390" cy="170" r="70" fill="#fff" fill-opacity=".10" />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M20 ${60 + i * 28} q 30 -${22 + i * 4} 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0`} fill="none" stroke="#fff" stroke-opacity={0.55 - i * 0.1} stroke-width="6" stroke-linecap="round" />
        ))}
        {[140, 170, 200, 230, 260, 290, 320].map((x, i) => {
          const h = [30, 60, 90, 50, 80, 40, 70][i];
          return <rect key={x} x={x} y={150 - h / 2} width="12" height={h} rx="6" fill="#fff" fill-opacity=".75" />;
        })}
      </svg>
    );
  }
  if (kind === 'keys') {
    return (
      <svg class="hero-deco" viewBox="0 0 400 200" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
        <circle cx="350" cy="30" r="80" fill="#fff" fill-opacity=".10" />
        <g transform="rotate(-8 250 120)">
          {Array.from({ length: 7 }, (_, i) => (
            <rect key={i} x={110 + i * 40} y="50" width="36" height="140" rx="9" fill="#fff" fill-opacity=".9" />
          ))}
          {[0, 1, 3, 4, 5].map((i) => (
            <rect key={i} x={133 + i * 40} y="50" width="24" height="82" rx="7" fill="#0f7b52" fill-opacity=".85" />
          ))}
        </g>
        <path d="M60 60 v-34 l24 -6 v34" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="54" cy="62" r="8" fill="#fff" fill-opacity=".6" />
        <circle cx="78" cy="56" r="8" fill="#fff" fill-opacity=".6" />
      </svg>
    );
  }
  return (
    <svg class="hero-deco" viewBox="0 0 400 200" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <circle cx="330" cy="60" r="100" fill="#fff" fill-opacity=".10" />
      <circle cx="260" cy="170" r="60" fill="#fff" fill-opacity=".08" />
      {[[300, 70, 34], [360, 140, 22], [230, 130, 18], [350, 30, 14]].map(([x, y, r], i) => (
        <path key={i} d={`M${x} ${y - r} q ${r * 0.18} ${r * 0.82} ${r} ${r} q -${r * 0.82} ${r * 0.18} -${r} ${r} q -${r * 0.18} -${r * 0.82} -${r} -${r} q ${r * 0.82} -${r * 0.18} ${r} -${r} z`} fill="#fff" fill-opacity={0.9 - i * 0.12} />
      ))}
      <path d="M40 150 q 40 -70 90 -20 t 80 -10" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 12" />
    </svg>
  );
}

export function Hero({ kind, Icon, title, children, extra }: { kind: HeroKind; Icon: LucideIcon; title: string; children?: ComponentChildren; extra?: ComponentChildren }) {
  return (
    <header class={`hero ${kind}`}>
      <Deco kind={kind} />
      <div class="hero-body">
        <div class="hero-icon"><Icon size={30} strokeWidth={2.4} /></div>
        <h1>{title}</h1>
        {children && <p>{children}</p>}
        {extra}
      </div>
    </header>
  );
}
