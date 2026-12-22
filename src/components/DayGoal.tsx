import { PawPrint } from 'lucide-react';
import { ROUNDS_PER_DAY } from '../motivation';

/** Drie pootjes: één per getypte ronde van vandaag */
export function DayGoal({ rounds, className = '' }: { rounds: number; className?: string }) {
  const done = rounds >= ROUNDS_PER_DAY;
  return (
    <p className={`inline-flex items-center gap-2 font-semibold text-stone-600 dark:text-stone-300 ${className}`}>
      <span className="flex gap-1" aria-hidden="true">
        {Array.from({ length: ROUNDS_PER_DAY }, (_, i) => (
          <PawPrint key={i} className={`w-6 h-6 ${i < rounds ? 'text-orange-500 fill-current' : 'text-stone-300 dark:text-stone-600'}`} />
        ))}
      </span>
      {done ? 'Dagdoel gehaald!' : `Vandaag ${rounds} van ${ROUNDS_PER_DAY} rondes`}
    </p>
  );
}
