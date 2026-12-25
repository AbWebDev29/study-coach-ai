const SKINS = [
  { color: '#4a4469', ink: '#f1d9a4', door: '#8f3a31', height: 640, win: 'lattice', flowers: '#e58c95' },
  { color: '#1d2c52', ink: '#eccf8c', door: '#4d7192', height: 690, win: 'arch', flowers: '#f2e6d0', ivy: 14 },
  { color: '#66703f', ink: '#f4e2b4', door: '#1f4f41', height: 655, win: 'shutter', flowers: '#d9564c', ivy: 166 },
  { color: '#e9bdbd', ink: '#4a1f2c', door: '#a83a30', height: 625, win: 'arch', flowers: '#e58c95' },
  { color: '#533a7c', ink: '#eccf8c', door: '#722c2e', height: 700, win: 'arch', flowers: '#f2e6d0' },
  { color: '#b98760', ink: '#2b1a18', door: '#6b2b22', height: 665, win: 'gothic', flowers: '#d9564c' },
  { color: '#24574a', ink: '#f1d9a4', door: '#9c362c', height: 645, win: 'lattice', flowers: '#e58c95' },
];
const SERIF = "'EB Garamond', Georgia, serif";
const range = (n) => Array.from({ length: n }, (_, i) => i);

function wrapTitle(text) {
  return text.toUpperCase().split(/\s+/).reduce((lines, word) => {
    const last = lines[lines.length - 1];
    if (last && `${last} ${word}`.length > 13) lines.push(word);
    else lines[lines.length - 1] = `${last} ${word}`.trim();
    return lines;
  }, ['']).slice(0, 6);
}

const Leaf = ({ x, y, r, fill }) => <path d={`M${x} ${y}q6 -9 13 0q-7 9 -13 0z`} fill={fill} transform={`rotate(${r} ${x} ${y})`} />;

function Foliage({ x, y, width, count, flower }) {
  return range(count).map((i) => {
    const a = x + ((i * 37) % width);
    const b = y - ((i * 17) % 13);
    return (
      <g key={i}>
        <Leaf x={a} y={b} r={(i * 47) % 360} fill={['#3f6b3f', '#5a8a4a', '#2f5537'][i % 3]} />
        {i % 3 === 0 && (<><circle cx={a + 5} cy={b - 3} r="4.5" fill={flower} /><circle cx={a + 5} cy={b - 3} r="1.6" fill="#ffe3a0" /></>)}
      </g>
    );
  });
}

function HouseWindow({ kind, index, lit, reading }) {
  const shape = {
    arch: 'M47 404V315a43 43 0 0 1 86 0V404Z',
    gothic: 'M47 404V322Q47 284 90 272Q133 284 133 322V404Z',
  }[kind] || 'M47 272h86v132h-86z';
  const clip = `window-${index}`;
  const curtain = kind === 'arch' && { fill: index === 3 ? '#f4efe6' : '#e7b661', opacity: lit ? 0.92 : 0.45 };
  return (
    <g>
      <path d={shape} fill="none" stroke="rgba(0,0,0,.35)" strokeWidth="17" transform="translate(2 3)" />
      <path d={shape} fill={lit ? 'url(#lit)' : 'url(#unlit)'} stroke="#d9ccae" strokeWidth="12" />
      {reading && <path className="lamp" style={{ animationDelay: `${index * 0.3}s` }} d={shape} fill="url(#lit)" />}
      <clipPath id={clip}><path d={shape} /></clipPath>
      <g clipPath={`url(#${clip})`}>
        {kind === 'shutter' && range(8).map((j) => (
          <g key={j}><rect x="47" y={272 + j * 8} width="86" height="6" fill="#b58a52" /><rect x="47" y={277 + j * 8} width="86" height="2" fill="#6d4c2c" /></g>
        ))}
        {curtain && (
          <g {...curtain}>
            <path d="M47 272H87Q83 342 55 372L61 404H47Z" />
            <path d="M133 272H93Q97 342 125 372L119 404H133Z" />
          </g>
        )}
        {kind === 'gothic' && ['#b0433b', '#3f7a68', '#d7a641', '#47639c'].map((c, j) => (
          <circle key={c} cx={70 + (j % 2) * 40} cy={312 + (j >> 1) * 36} r="14" fill={c} opacity={lit ? 0.85 : 0.4} />
        ))}
        {(kind === 'lattice' || kind === 'gothic') && range(16).map((j) => (
          <path key={j} d={`M${47 + (j - 6) * 18} 272l82 132M${47 + (j - 6) * 18 + 80} 272l-82 132`} stroke="#5b3f2a" strokeWidth="2" fill="none" />
        ))}
        <path d="M47 272h40L47 342z" fill="#fff" opacity=".12" />
      </g>
      {(kind === 'arch' || kind === 'shutter') && <path d="M90 272V404M47 344H133" stroke="#d9ccae" strokeWidth="4" />}
      <rect x="36" y="408" width="108" height="10" rx="2" fill="#e3d7ba" />
      <rect x="40" y="418" width="100" height="4" fill="rgba(0,0,0,.35)" />
      {index % 2 === 0 ? (
        <><rect x="44" y="402" width="92" height="17" rx="2" fill="#8a4a2e" /><Foliage x={46} y={404} width={80} count={16} flower={index === 6 ? '#8f9fe0' : '#d9564c'} /></>
      ) : (
        <><path d="M58 408l3-15h14l3 15z" fill="#b5603a" /><Foliage x={56} y={392} width={18} count={6} flower="#e58c95" /></>
      )}
    </g>
  );
}

const Reader = () => (
  <g transform="translate(46 -78)">
    <path d="M10 26l20 50h40" fill="none" stroke="#e9dcc0" strokeWidth="6" />
    <path d="M22 80l20-26M70 80L52 54" stroke="#7b5a3a" strokeWidth="4" />
    <path d="M30 34q18-9 25 8l6 28H42z" fill="#9c362c" />
    <path d="M48 68q30-6 34 0l10 16" fill="none" stroke="#263457" strokeWidth="11" strokeLinecap="round" />
    <circle cx="42" cy="20" r="13" fill="#e8b48e" />
    <path d="M28 22q-2-22 18-18q15 3 10 17q-8-10-18-7q-1 8-10 8z" fill="#3a2320" />
    <path d="M54 46l19-9 4 7 12-9 5 16-17 9z" fill="#fbf4e1" stroke="#1f4f41" strokeWidth="2.5" />
    <path d="M40 44q8 16 26 6" fill="none" stroke="#9c362c" strokeWidth="7" strokeLinecap="round" />
  </g>
);

export default function House({ index, topic, done, here, lit, foot, reading }) {
  const skin = SKINS[index];
  const top = 730 - skin.height;
  const body = `M6 730V${top + 22}Q6 ${top + 4} 30 ${top}Q90 ${top - 12} 150 ${top}Q174 ${top + 4} 174 ${top + 22}V730Z`;
  const lines = wrapTitle(topic || `Day ${index + 1}`);
  const size = lines.length > 3 ? 15 : 17;
  const titleY = top + 52 + size + Math.max(0, (4 - lines.length) * 9);
  const arch = index !== 0 && index !== 6;
  const doorShape = arch ? 'M54 712V592a36 36 0 0 1 72 0V712Z' : 'M54 712V560h72V712Z';
  const panelY = arch ? 590 : 572;

  return (
    <svg viewBox="0 -60 180 790" aria-hidden="true">
      <rect x={index % 2 ? 38 : 126} y={top - 46} width="14" height="50" fill="#2a2733" />
      <rect x={index % 2 ? 34 : 122} y={top - 52} width="22" height="9" rx="2" fill="#3d3947" />
      <path d={body} fill={skin.color} stroke="#171426" strokeWidth="2.5" />
      <path d={body} fill="url(#round)" />
      <path d={body} filter="url(#cloth)" opacity=".32" />
      <path d={`M20 ${top + 8}V726`} stroke="rgba(255,255,255,.22)" strokeWidth="3" />
      <path d={`M27 ${top + 6}V726M158 ${top + 8}V726`} stroke="rgba(0,0,0,.28)" strokeWidth="2.5" />
      {[top + 20, top + 32].map((y) => (
        <g key={y}><rect x="7" y={y} width="166" height="5" fill="url(#gold)" /><rect x="7" y={y + 5} width="166" height="2" fill="rgba(0,0,0,.35)" /></g>
      ))}
      {lines.map((line, j) => (
        <text key={j} x="90" y={titleY + j * (size + 4)} textAnchor="middle" fontFamily={SERIF} fontWeight="700" fontSize={size} fill={skin.ink}
          {...(line.length > 13 ? { textLength: 144, lengthAdjust: 'spacingAndGlyphs' } : {})}>{line}</text>
      ))}
      <HouseWindow kind={skin.win} index={index} lit={lit} reading={reading} />
      <rect x="40" y="446" width="100" height="2.5" fill="url(#gold)" />
      <text x="90" y="478" textAnchor="middle" fontFamily={SERIF} fontWeight="600" fontSize="22" fill={skin.ink}>{foot}</text>
      <rect x="62" y="492" width="56" height="2.5" fill="url(#gold)" />
      <rect x="72" y="516" width="36" height="22" rx="4" fill="url(#gold)" stroke="#4a3517" />
      <text x="90" y="533" textAnchor="middle" fontFamily={SERIF} fontWeight="700" fontSize="17" fill="#2b1d0c">{index + 1}</text>
      <path d={doorShape} fill="none" stroke="#d9ccae" strokeWidth="13" />
      <path d={doorShape} fill={skin.door} />
      <path d={doorShape} fill="url(#round)" />
      <path d={`M64 ${panelY}h21v44H64zM95 ${panelY}h21v44H95zM64 646h21v54H64zM95 646h21v54H95z`} fill="rgba(0,0,0,.14)" stroke="rgba(0,0,0,.45)" strokeWidth="2" />
      <circle cx="112" cy="642" r="4.5" fill="url(#gold)" />
      {done && (
        <g>
          <circle cx="90" cy="600" r="15" fill="none" stroke="#3f6b3f" strokeWidth="8" />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <Leaf key={a} x={90 + 15 * Math.cos(a / 57.3)} y={600 + 15 * Math.sin(a / 57.3)} r={a} fill="#6f9e55" />
          ))}
          <path d="M82 614l8-5 8 5-3 11-5-7-5 7z" fill="#c4433a" />
        </g>
      )}
      <rect x="42" y="712" width="96" height="8" fill="#c9bda2" />
      <rect x="34" y="720" width="112" height="10" fill="#aa9d86" />
      {[24, 156].map((x) => (
        <g key={x}>
          <circle cx={x} cy="604" r="30" fill="url(#glow)" />
          <path d={`M${x - 7} 594h14l-3 22h-8z`} fill="#ffd57e" stroke="#1b1720" strokeWidth="3" />
          <path d={`M${x - 10} 594l10-9 10 9z`} fill="#1b1720" />
        </g>
      ))}
      <path d="M141 704h26l-4 26h-18z" fill="#a95634" />
      <rect x="139" y="700" width="30" height="7" fill="#c06a40" />
      <Foliage x={140} y={700} width={24} count={11} flower={skin.flowers} />
      {skin.ivy && (
        <g>
          <path d={`M${skin.ivy} 724C${skin.ivy + 16} 640 ${skin.ivy - 14} 560 ${skin.ivy + 6} 470S${skin.ivy - 8} 390 ${skin.ivy + 4} 350`} fill="none" stroke="#2f4a2c" strokeWidth="2.5" />
          {range(22).map((j) => <Leaf key={j} x={skin.ivy + (j % 2 ? 3 : -9)} y={716 - j * 17} r={j * 53} fill={['#3f6b3f', '#557f42'][j % 2]} />)}
        </g>
      )}
      {here && <g transform={`translate(0 ${top - 4})`}><Reader /></g>}
    </svg>
  );
}
