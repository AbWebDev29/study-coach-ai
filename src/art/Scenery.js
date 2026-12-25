const range = (n) => Array.from({ length: n }, (_, i) => i);
const CLOUDS = [[40, 330, 1.3], [560, 250, 0.8], [980, 190, 1], [1120, 420, 1.4], [260, 520, 1]];
const stops = (list) => list.map(([offset, color, opacity = 1]) => <stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />);

export const Defs = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
    <defs>
      <linearGradient id="round">{stops([[0, '#000', 0.45], [0.09, '#000', 0.08], [0.26, '#fff', 0.16], [0.55, '#fff', 0], [0.85, '#000', 0.2], [1, '#000', 0.5]])}</linearGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2=".3">{stops([[0, '#8d6a2c'], [0.3, '#f5dc96'], [0.5, '#b8903f'], [0.75, '#fbe9b4'], [1, '#8d6a2c']])}</linearGradient>
      <radialGradient id="lit" cy=".4" r=".8">{stops([[0, '#fff3bd'], [0.55, '#f6bd5a'], [1, '#a7602c']])}</radialGradient>
      <linearGradient id="unlit" x1="0" y1="0" x2="1" y2="1">{stops([[0, '#4a5580'], [0.45, '#1c2140'], [1, '#10122a']])}</linearGradient>
      <radialGradient id="glow">{stops([[0, '#ffd27a', 0.75], [1, '#ffd27a', 0]])}</radialGradient>
      <filter id="cloth" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="7" />
        <feColorMatrix values="0 0 0 0 .5 0 0 0 0 .45 0 0 0 0 .4 1.4 0 0 -.55 0" />
        <feComposite in2="SourceAlpha" operator="in" />
      </filter>
    </defs>
  </svg>
);

export const Sky = () => (
  <svg className="clouds" aria-hidden="true" viewBox="0 0 1400 900" preserveAspectRatio="xMidYMin slice">
    <filter id="soft"><feGaussianBlur stdDeviation="5" /></filter>
    {range(70).map((i) => <circle key={i} cx={(i * 197) % 1400} cy={(i * 89) % 300} r={i % 5 ? 1 : 2} fill="#fff3d8" opacity={0.4 + (i % 4) * 0.15} />)}
    <circle cx="1190" cy="120" r="90" fill="#f7a460" opacity=".22" filter="url(#soft)" />
    <circle cx="1190" cy="120" r="52" fill="#f6ab66" />
    {CLOUDS.map(([x, y, k]) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${k})`} filter="url(#soft)">
        <g fill="#f4cdb4" opacity=".75"><ellipse cx="80" cy="30" rx="90" ry="22" /><circle cx="60" cy="14" r="30" /><circle cx="104" cy="6" r="38" /><circle cx="146" cy="22" r="24" /></g>
        <ellipse cx="96" cy="40" rx="96" ry="12" fill="#b9748a" opacity=".7" />
      </g>
    ))}
  </svg>
);

export const Ground = () => (
  <svg className="ground" aria-hidden="true" viewBox="0 0 1400 96" preserveAspectRatio="none">
    <rect width="1400" height="40" fill="#b9ab98" />
    <path d="M0 1H1400M0 40H1400" stroke="#4b4250" strokeWidth="3" />
    <path d={range(20).map((i) => `M${20 + i * 70} 3l-14 36`).join('')} stroke="#7d7077" strokeWidth="1.5" />
    <rect y="42" width="1400" height="54" fill="#2b2c44" />
    <g fill="#474663">
      {range(230).map((i) => <rect key={i} x={(i % 46) * 31 + (Math.floor(i / 46) % 2) * 15} y={46 + Math.floor(i / 46) * 10} width="26" height="7" rx="3.5" opacity={0.45 + ((i * 7) % 10) / 20} />)}
    </g>
    <path d="M90 72h150l-10 14H80z" fill="#e8dfc8" />
  </svg>
);
