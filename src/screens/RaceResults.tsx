import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { List, RotateCcw } from 'lucide-react';
import { Tiger } from '../components/Tiger';
import { sounds } from '../sound';
import type { RaceResult } from '../types';

export function RaceResults({ result, best, stage, outfit, sound, onRetry, onHome }: {
  result: RaceResult;
  best: number;
  stage: number;
  outfit: string;
  sound: boolean;
  onRetry: () => void;
  onHome: () => void;
}) {
  useEffect(() => {
    if (!result.won) return;
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, colors: ['#f97316', '#fbbf24', '#ffffff', '#431407'] });
    if (sound) sounds.party();
  }, [result, sound]);

  // Enter = nog een race, zodat je niet naar de muis hoeft te grijpen
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (event.key === 'Enter' && !(event.target instanceof HTMLButtonElement)) onRetry();
      if (event.key === 'Escape') onHome();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onRetry, onHome]);

  const title = result.won ? (result.firstRace ? 'Gewonnen! Dit is je eerste record.' : 'Gewonnen! Een nieuw record.') : 'De grijze tijger was deze keer sneller.';
  return (
    <section className="glass rounded-3xl p-6 sm:p-8 space-y-6 text-center">
      <Tiger stage={stage} outfit={outfit} className="w-32 h-32 mx-auto" />
      <div>
        <h2 className="font-display text-2xl font-bold">{title}</h2>
        {!result.won && (
          <p className="text-stone-600 dark:text-stone-300">
            {result.errors > 0 ? 'Een fout kost tijd. Typ rustig en juist, dan win je sneller.' : 'Geen enkele fout! Nog een klein beetje sneller.'}
          </p>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Speed label="Deze race" wpm={result.wpm} />
        <Speed label="Jouw record" wpm={best} />
      </div>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <button onClick={onRetry} className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-bold">
          <RotateCcw className="w-5 h-5" /> Nog een race <span className="text-xs opacity-70">(Enter)</span>
        </button>
        <button onClick={onHome} className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 font-bold">
          <List className="w-5 h-5" /> Terug
        </button>
      </div>
    </section>
  );
}

function Speed({ label, wpm }: { label: string; wpm: number }) {
  return (
    <div className="rounded-2xl bg-stone-100 dark:bg-stone-800/60 p-3">
      <p className="font-display text-3xl font-extrabold tabular-nums">{wpm.toLocaleString('nl-BE')}</p>
      <p className="text-xs text-stone-500 dark:text-stone-400">{label}, woorden per minuut</p>
    </div>
  );
}
