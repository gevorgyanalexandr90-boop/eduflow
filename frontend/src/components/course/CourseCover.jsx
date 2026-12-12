import { memo } from 'react';
import { CategoryIcon } from '../ui/Icon.jsx';

/** Mixes two hex colours. t = 0 → a, t = 1 → b. */
export function mixHex(a, b, t) {
  const pa = a.replace('#', '').match(/.{2}/g).map((h) => parseInt(h, 16));
  const pb = b.replace('#', '').match(/.{2}/g).map((h) => parseInt(h, 16));
  return `#${pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}

/* Eight generative patterns. Each draws white shapes on a 400×225 canvas. */
const PATTERNS = [
  // 0 — concentric rings
  (s) => [0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={330 - s * 4} cy={40} r={34 + i * 30} fill="none" stroke="#fff" strokeOpacity={0.22 - i * 0.025} strokeWidth="2" />),
  // 1 — diagonal ribbons
  (s) => [0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={140 + i * 46 - s * 3} y={-60} width="18" height="360" rx="9" fill="#fff" fillOpacity={0.05 + (i % 3) * 0.04} transform={`rotate(32 ${200 + i * 20} 112)`} />),
  // 2 — dot grid fading out
  (s) => {
    const dots = [];
    for (let x = 0; x < 9; x += 1) for (let y = 0; y < 6; y += 1) dots.push(<circle key={`${x}-${y}`} cx={170 + x * 26} cy={22 + y * 36 + (x % 2) * 10} r={3 + ((x + y + s) % 3)} fill="#fff" fillOpacity={0.08 + x * 0.025} />);
    return dots;
  },
  // 3 — rising bars
  (s) => [0, 1, 2, 3, 4, 5].map((i) => {
    const h = 40 + ((i * 37 + s * 11) % 120);
    return <rect key={i} x={190 + i * 34} y={225 - h} width="22" height={h + 12} rx="8" fill="#fff" fillOpacity={0.1 + i * 0.03} />;
  }),
  // 4 — layered waves
  () => [0, 1, 2, 3].map((i) => <path key={i} d={`M0 ${150 + i * 18} C 100 ${110 + i * 18}, 220 ${200 + i * 18}, 400 ${120 + i * 18} L400 225 L0 225Z`} fill="#fff" fillOpacity={0.06 + i * 0.03} />),
  // 5 — orbits
  (s) => [0, 1, 2].map((i) => (
    <g key={i}>
      <ellipse cx="300" cy="112" rx={70 + i * 42} ry={30 + i * 22} fill="none" stroke="#fff" strokeOpacity={0.22} strokeWidth="1.5" transform={`rotate(${-18 + i * 14 + s} 300 112)`} />
      <circle cx={300 + (70 + i * 42) * Math.cos(i + s)} cy={112 + (30 + i * 22) * Math.sin(i + s)} r={5 + i} fill="#fff" fillOpacity="0.55" />
    </g>
  )),
  // 6 — triangles
  (s) => [0, 1, 2, 3, 4].map((i) => {
    const x = 180 + i * 48;
    const y = 30 + ((i * 53 + s * 7) % 110);
    return <path key={i} d={`M${x} ${y + 70} L${x + 40} ${y} L${x + 80} ${y + 70}Z`} fill="#fff" fillOpacity={0.07 + (i % 3) * 0.05} />;
  }),
  // 7 — overlapping tiles
  (s) => [0, 1, 2, 3].map((i) => <rect key={i} x={200 + i * 38} y={30 + i * 22 - s} width="110" height="110" rx="22" fill="none" stroke="#fff" strokeOpacity={0.18 + i * 0.05} strokeWidth="2" transform={`rotate(${12 * i} ${255 + i * 38} ${85 + i * 22})`} />),
];

function CourseCover({ course, size = 'md', className = '', showIcon = true }) {
  const color = course?.category?.color || '#635BFF';
  const theme = Number(course?.theme ?? 0) % PATTERNS.length;
  const seed = Number(course?.id ?? 1) % 5;
  const deep = mixHex(color, '#171827', 0.55);
  const gradId = `cover-grad-${course?.id ?? 'x'}-${theme}`;

  return (
    <div className={`course-cover course-cover--${size} ${className}`} style={{ '--cover-color': color }}>
      <svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={mixHex(color, '#ffffff', 0.08)} />
            <stop offset="1" stopColor={deep} />
          </linearGradient>
        </defs>
        <rect width="400" height="225" fill={`url(#${gradId})`} />
        {PATTERNS[theme](seed)}
      </svg>
      {showIcon && (
        <span className="course-cover__icon">
          <CategoryIcon name={course?.category?.icon} size={size === 'lg' ? 30 : size === 'sm' ? 16 : 22} strokeWidth={2} />
        </span>
      )}
    </div>
  );
}

export default memo(CourseCover);
