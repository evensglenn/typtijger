import type { ReactNode } from 'react';
import { avatarColor, initialOf } from '../profiles';

// Tijgerstrepen uit het logo, op dezelfde plaats aan de zijkanten
const STRIPES = [
  'M0 70 C70 80 120 110 150 150 C100 130 50 125 0 130 Z',
  'M0 230 C60 235 95 250 112 270 C70 262 35 265 0 278 Z',
  'M0 380 C70 370 120 345 150 312 C105 330 50 340 0 336 Z',
];

/** Rond bolletje in de gegeven kleur, met de tijgerstrepen uit het logo */
export function StripedCircle({ color, children, size = 'w-16 h-16' }: { color: string; children: ReactNode; size?: string }) {
  return (
    <span aria-hidden="true" className={`relative ${size} shrink-0 rounded-full overflow-hidden flex items-center justify-center shadow-md ${color}`}>
      <svg viewBox="0 0 512 512" className="absolute inset-0 w-full h-full">
        <g fill="#000" opacity="0.28">
          {STRIPES.map(d => (
            <path key={d} d={d} />
          ))}
          <g transform="translate(512 0) scale(-1 1)">
            {STRIPES.map(d => (
              <path key={d} d={d} />
            ))}
          </g>
        </g>
      </svg>
      <span className="relative flex items-center justify-center drop-shadow">{children}</span>
    </span>
  );
}

/** Gekleurd bolletje met de eerste letter van de speler */
export function PlayerAvatar({ uid, firstName, size }: { uid: string; firstName: string; size?: string }) {
  return (
    <StripedCircle color={avatarColor(uid)} size={size}>
      <span className="font-display text-3xl font-extrabold text-white">{initialOf(firstName)}</span>
    </StripedCircle>
  );
}
