// De tijger groeit in 10 fases (0 tot 9), zie TIGER_STAGES in progress.ts.
// Elke fase heeft een eigen kenmerk: wangetjes, tong, hoofdband, bliksem, wenkbrauwen, bril, kroon, goud.

import { useId } from 'react';
import { GLASSES, HATS, Outfit } from './Outfit';

const SCALE = [0.66, 0.7, 0.74, 0.78, 0.84, 0.88, 0.92, 0.95, 1, 1];
const EYE_RADIUS = [13, 13, 12, 12, 10, 10, 9, 9, 9, 9];
const CHEEK_STRIPES = [1, 1, 2, 2, 2, 3, 3, 3, 3, 3];

/** Klein glinstersterretje voor de gouden legende */
const sparkle = (x: number, y: number, r: number) =>
  `M${x} ${y - r} L${x + r * 0.25} ${y - r * 0.25} L${x + r} ${y} L${x + r * 0.25} ${y + r * 0.25} L${x} ${y + r} L${x - r * 0.25} ${y + r * 0.25} L${x - r} ${y} L${x - r * 0.25} ${y - r * 0.25} Z`;

export function Tiger({ stage, outfit = '', className }: { stage: number; outfit?: string; className?: string }) {
  const s = Math.max(0, Math.min(9, stage));
  const golden = s === 9;
  const furId = `tiger-fur-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const fur = golden ? ['#fef9c3', '#eab308'] : ['#fdba74', '#f97316'];
  const ear = golden ? '#eab308' : '#f97316';
  const eyeRadius = EYE_RADIUS[s];

  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label="Jouw tijger">
      <defs>
        <radialGradient id={furId} cx="0.5" cy="0.4" r="0.7">
          <stop offset="0" stopColor={fur[0]} />
          <stop offset="1" stopColor={fur[1]} />
        </radialGradient>
      </defs>

      {golden && (
        <g fill="#fbbf24">
          <path d={sparkle(22, 40, 10)} />
          <path d={sparkle(180, 52, 8)} />
          <path d={sparkle(176, 168, 9)} />
          <path d={sparkle(26, 170, 7)} />
        </g>
      )}

      <g transform={`translate(100 110) scale(${SCALE[s]}) translate(-100 -110)`}>
        {/* Oren */}
        {[52, 148].map(x => (
          <g key={x}>
            <circle cx={x} cy={58} r={27} fill={ear} />
            <circle cx={x} cy={60} r={14} fill="#fecaca" />
          </g>
        ))}

        {/* Kop */}
        <ellipse cx={100} cy={112} rx={78} ry={70} fill={`url(#${furId})`} />

        {/* Strepen op het voorhoofd */}
        <g fill="#431407">
          <path d="M100 44 C94 56 94 66 100 74 C106 66 106 56 100 44 Z" />
          {s >= 2 && <path d="M80 48 C78 58 80 66 86 72 C88 62 86 54 80 48 Z" />}
          {s >= 2 && <path d="M120 48 C122 58 120 66 114 72 C112 62 114 54 120 48 Z" />}
        </g>

        {/* Hoofdband van de dappere welp */}
        {(s === 3 || s === 4) && (
          <g>
            <path d="M28 76 C70 60 130 60 172 76 L170 90 C130 74 70 74 30 90 Z" fill="#ef4444" />
            <path d="M166 80 L186 70 L182 88 Z M166 84 L184 96 L168 98 Z" fill="#dc2626" />
          </g>
        )}

        {/* Strepen op de wangen */}
        <g fill="#431407">
          {Array.from({ length: CHEEK_STRIPES[s] }, (_, i) => {
            const y = 100 + i * 18;
            return (
              <g key={i}>
                <path d={`M22 ${y} C38 ${y + 2} 48 ${y + 6} 54 ${y + 12} C42 ${y + 9} 32 ${y + 9} 24 ${y + 10} Z`} />
                <path d={`M178 ${y} C162 ${y + 2} 152 ${y + 6} 146 ${y + 12} C158 ${y + 9} 168 ${y + 9} 176 ${y + 10} Z`} />
              </g>
            );
          })}
        </g>

        {/* Roze wangetjes */}
        {s >= 1 && s <= 4 && (
          <g fill="#fb7185" opacity={0.45}>
            <ellipse cx={52} cy={128} rx={11} ry={7} />
            <ellipse cx={148} cy={128} rx={11} ry={7} />
          </g>
        )}

        {/* Snuit */}
        <ellipse cx={84} cy={142} rx={24} ry={20} fill="#fff7ed" />
        <ellipse cx={116} cy={142} rx={24} ry={20} fill="#fff7ed" />

        {/* Bliksem van de snelle tijger (blijft daarna) */}
        {s >= 5 && (
          <path
            d="M150 112 L138 132 L148 132 L140 150 L162 126 L151 126 L158 112 Z"
            fill="#facc15"
            stroke="#a16207"
            strokeWidth={2}
            strokeLinejoin="round"
          />
        )}

        {/* Ogen */}
        {[72, 128].map(x => (
          <g key={x}>
            <circle cx={x} cy={102} r={eyeRadius} fill="#1c1917" />
            <circle cx={x + eyeRadius * 0.35} cy={102 - eyeRadius * 0.35} r={eyeRadius * 0.35} fill="#fff" />
          </g>
        ))}

        {/* Stoere wenkbrauwen */}
        {s >= 6 && (
          <g stroke="#431407" strokeWidth={5} strokeLinecap="round">
            <line x1={60} y1={84} x2={82} y2={88} />
            <line x1={140} y1={84} x2={118} y2={88} />
          </g>
        )}

        {/* Bril van de wijze tijger */}
        {s === 7 && !GLASSES.includes(outfit) && (
          <g fill="none" stroke="#1c1917" strokeWidth={4}>
            <circle cx={72} cy={102} r={17} />
            <circle cx={128} cy={102} r={17} />
            <path d="M89 100 C95 95 105 95 111 100" />
          </g>
        )}

        {/* Neus en mond */}
        <path d="M90 126 L110 126 L100 138 Z" fill="#f472b6" stroke="#be185d" strokeWidth={2} strokeLinejoin="round" />
        <path
          d="M100 138 C98 148 88 150 84 146 M100 138 C102 148 112 150 116 146"
          fill="none"
          stroke="#431407"
          strokeWidth={3}
          strokeLinecap="round"
        />
        {s === 2 && <path d="M90 146 C90 172 110 172 110 146 Z" fill="#fb7185" stroke="#e11d48" strokeWidth={2} />}

        {/* Kroon voor de koning en de gouden legende */}
        {s >= 8 && !HATS.includes(outfit) && (
          <g transform="translate(100 30)">
            <path d="M-34 14 L-34 -12 L-17 2 L0 -20 L17 2 L34 -12 L34 14 Z" fill="#fbbf24" stroke="#b45309" strokeWidth={3} strokeLinejoin="round" />
            <circle cx={0} cy={4} r={5} fill={golden ? '#3b82f6' : '#ef4444'} />
          </g>
        )}

        <Outfit id={outfit} />
      </g>
    </svg>
  );
}
