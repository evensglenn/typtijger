import type { ReactNode } from 'react';
import { FINGER_COLORS, type Finger } from '../keyboard';

/** Vinger van de linkerhand: van knokkel naar top. De rechterhand is het spiegelbeeld. */
const FINGERS = [
  { left: 'L5', right: 'R5', d: 'M20 64 L11 38' },
  { left: 'L4', right: 'R4', d: 'M38 58 L34 19' },
  { left: 'L3', right: 'R3', d: 'M57 57 L57 11' },
  { left: 'L2', right: 'R2', d: 'M75 60 L80 20' },
  { left: 'T', right: 'T', d: 'M80 88 L106 68' },
] as const;

const SKIN = 'stroke-[#d5dfcb] dark:stroke-[#2b3a30]';

/** Twee handen in dezelfde kleuren als de toetsen: gekleurd = deze vinger gebruik je nu */
export function Hands({ active, children }: { active: readonly Finger[]; /** Uitleg tussen de handen */ children?: ReactNode }) {
  return (
    <div className="flex justify-center items-center">
      <Hand side="left" active={active} />
      {/* Vaste breedte, zodat de handen niet verspringen */}
      <div className="w-36 sm:w-60 flex flex-col items-center text-center text-sm sm:text-base leading-tight font-semibold text-stone-700 dark:text-stone-200">{children}</div>
      <Hand side="right" active={active} />
    </div>
  );
}

function Hand({ side, active }: { side: 'left' | 'right'; active: readonly Finger[] }) {
  return (
    <svg viewBox="0 0 118 108" aria-hidden="true" className={`h-20 sm:h-24 shrink-0 ${side === 'right' ? '-scale-x-100' : ''}`} fill="none" strokeLinecap="round" strokeWidth={15}>
      <rect x="12" y="56" width="72" height="48" rx="20" className="fill-[#d5dfcb] dark:fill-[#2b3a30]" />
      {FINGERS.map(finger => {
        const id = finger[side];
        return <path key={finger.d} d={finger.d} className={`transition-colors duration-100 ${active.includes(id) ? FINGER_COLORS[id].stroke : SKIN}`} />;
      })}
    </svg>
  );
}
