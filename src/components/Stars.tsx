import { Star } from 'lucide-react';

/** Drie sterren, waarvan `count` gevuld */
export function Stars({ count, className = 'w-4 h-4' }: { count: number; className?: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${count} van 3 sterren`}>
      {[0, 1, 2].map(i => (
        <Star
          key={i}
          className={`${className} ${i < count ? 'fill-amber-400 text-amber-500' : 'text-stone-300 dark:text-stone-600'}`}
          strokeWidth={2}
        />
      ))}
    </span>
  );
}
