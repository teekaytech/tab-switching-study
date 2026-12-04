import { SITES } from '../data/sites.js';

export default function Favicon({ site, size = 16 }) {
  const s = SITES[site];
  const r = s.shape === 'circle' ? size / 2 : s.shape === 'rounded' ? size / 4 : 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="favicon">
      <rect width={size} height={size} rx={r} fill={s.color} />
      <text
        x="50%" y="54%" textAnchor="middle" dominantBaseline="middle"
        fontSize={size * 0.68} fontWeight="700" fill="#fff" fontFamily="Arial, sans-serif"
      >
        {s.letter}
      </text>
    </svg>
  );
}
