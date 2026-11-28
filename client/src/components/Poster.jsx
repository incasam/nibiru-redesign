import { useId, useMemo } from 'react';

// Artă generativă pentru evenimente: planetă + inel + stele + orizontul mării.
// Fiecare eveniment primește o compoziție unică, derivată din slug și paleta proprie.
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed) {
  let s = seed || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 10000) / 10000;
  };
}

export default function Poster({ palette = ['#ff6a3d', '#ff2e88', '#7c5cff'], seed = 'nibiru', className = '', children, horizon = true }) {
  const uid = useId().replace(/:/g, '');
  const [c1, c2, c3] = palette;

  const g = useMemo(() => {
    const r = rng(hash(seed));
    return {
      cx: 22 + r() * 56,
      cy: 22 + r() * 30,
      rad: 16 + r() * 14,
      ring: -30 + r() * 60,
      ringRx: 1.45 + r() * 0.5,
      moon: { x: 8 + r() * 84, y: 8 + r() * 30, r: 1.5 + r() * 2.5 },
      stars: Array.from({ length: 26 }, () => ({ x: r() * 100, y: r() * 62, s: 0.15 + r() * 0.45, o: 0.3 + r() * 0.7 })),
      variant: Math.floor(r() * 3),
    };
  }, [seed]);

  return (
    <div className={`poster ${className}`}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id={`bg${uid}`} x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0" stopColor="#0b0717" />
            <stop offset="0.55" stopColor={c3} stopOpacity="0.85" />
            <stop offset="1" stopColor={c2} />
          </linearGradient>
          <radialGradient id={`pl${uid}`} cx="0.32" cy="0.28" r="0.85">
            <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
            <stop offset="0.18" stopColor={c1} />
            <stop offset="0.62" stopColor={c2} />
            <stop offset="1" stopColor={c3} />
          </radialGradient>
          <radialGradient id={`gl${uid}`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={c1} stopOpacity="0.55" />
            <stop offset="1" stopColor={c1} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`sea${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={c1} stopOpacity="0.5" />
            <stop offset="1" stopColor="#07060d" stopOpacity="0.95" />
          </linearGradient>
          <clipPath id={`clip${uid}`}>
            <circle cx={g.cx} cy={g.cy} r={g.rad} />
          </clipPath>
        </defs>

        <rect width="100" height="100" fill={`url(#bg${uid})`} />
        {g.stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#fff" opacity={s.o} />
        ))}
        <circle cx={g.cx} cy={g.cy} r={g.rad * 2.2} fill={`url(#gl${uid})`} />

        {/* inel spate */}
        <ellipse
          cx={g.cx}
          cy={g.cy}
          rx={g.rad * g.ringRx}
          ry={g.rad * 0.28}
          fill="none"
          stroke={c1}
          strokeOpacity="0.55"
          strokeWidth="0.9"
          transform={`rotate(${g.ring} ${g.cx} ${g.cy})`}
        />
        <circle cx={g.cx} cy={g.cy} r={g.rad} fill={`url(#pl${uid})`} />
        {g.variant === 1 && (
          <g clipPath={`url(#clip${uid})`} opacity="0.25">
            {Array.from({ length: 6 }, (_, i) => (
              <rect key={i} x={g.cx - g.rad} y={g.cy - g.rad + i * (g.rad / 3)} width={g.rad * 2} height={g.rad / 9} fill="#fff" />
            ))}
          </g>
        )}
        {g.variant === 2 && <circle cx={g.cx + g.rad * 0.35} cy={g.cy + g.rad * 0.2} r={g.rad * 0.9} fill="#07060d" opacity="0.35" clipPath={`url(#clip${uid})`} />}
        {/* inel față (jumătatea de jos) */}
        <path
          d={`M ${g.cx - g.rad * g.ringRx} ${g.cy} A ${g.rad * g.ringRx} ${g.rad * 0.28} 0 0 0 ${g.cx + g.rad * g.ringRx} ${g.cy}`}
          fill="none"
          stroke="#fff"
          strokeOpacity="0.85"
          strokeWidth="1.1"
          transform={`rotate(${g.ring} ${g.cx} ${g.cy})`}
        />
        <circle cx={g.moon.x} cy={g.moon.y} r={g.moon.r} fill="#fff" opacity="0.85" />

        {horizon && (
          <g>
            <rect x="0" y="70" width="100" height="30" fill={`url(#sea${uid})`} />
            {Array.from({ length: 7 }, (_, i) => (
              <rect key={i} x={i % 2 ? 10 : 0} y={71 + i * i * 0.55} width={i % 2 ? 80 : 100} height={0.25 + i * 0.08} fill="#fff" opacity={0.35 - i * 0.04} />
            ))}
          </g>
        )}
      </svg>
      <div className="poster-grain" />
      {children}
    </div>
  );
}
