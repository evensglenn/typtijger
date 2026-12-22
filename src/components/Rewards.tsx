import { Check, Lock } from 'lucide-react';
import { DAYS_PER_WEEK, OUTFITS, STICKERS, weekOf } from '../motivation';
import type { Progress } from '../types';
import { Tiger } from './Tiger';

const CARD = 'rounded-3xl bg-white/85 dark:bg-stone-900/80 shadow-sm p-5';

export function WeekCard({ progress }: { progress: Progress }) {
  const week = weekOf(progress, new Date());
  const done = week.filter(day => day.done).length;
  return (
    <section className={CARD}>
      <h2 className="font-display text-xl font-bold">Mijn week</h2>
      <p className="text-sm text-stone-600 dark:text-stone-300">
        {done >= DAYS_PER_WEEK ? 'Je weekdoel is gehaald. Knap!' : `${done} van ${DAYS_PER_WEEK} dagen. Een dag overslaan mag.`}
      </p>
      <ol className="mt-4 grid grid-cols-7 gap-1 sm:gap-3 text-center">
        {week.map(day => (
          <li key={day.key} aria-label={`${day.label}: ${day.done ? 'dagdoel gehaald' : `${day.rounds} rondes`}`} aria-current={day.isToday ? 'date' : undefined}>
            <span className={`text-sm font-semibold ${day.isToday ? 'text-orange-700 dark:text-orange-300' : 'text-stone-500 dark:text-stone-400'}`}>{day.label}</span>
            <span
              className={`mt-1 mx-auto w-10 h-10 flex items-center justify-center rounded-full font-bold ${
                day.done ? 'bg-emerald-700 text-white' : 'bg-emerald-900/5 text-stone-600 dark:bg-white/5 dark:text-stone-300'
              } ${day.isToday ? 'ring-2 ring-orange-500' : ''}`}
            >
              {day.done ? <Check className="w-5 h-5" strokeWidth={3} /> : day.rounds > 0 ? day.rounds : ''}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function StickerCard({ progress }: { progress: Progress }) {
  const count = progress.goalDays;
  // Is het album vol, dan krijgen de stickers opnieuw één voor één een gouden rand
  const golden = Math.max(0, count - STICKERS.length);
  return (
    <section className={CARD}>
      <h2 className="font-display text-xl font-bold">Mijn stickers</h2>
      <p className="text-sm text-stone-600 dark:text-stone-300">Haal je dagdoel van 3 rondes en je krijgt een sticker.</p>
      <ul className="mt-4 grid grid-cols-6 sm:grid-cols-10 gap-2">
        {STICKERS.map((sticker, index) => {
          const has = index < count;
          return (
            <li
              key={sticker.name}
              aria-label={has ? sticker.name : 'nog geen sticker'}
              className={`aspect-square flex items-center justify-center rounded-2xl text-3xl ${
                has ? 'bg-white dark:bg-stone-800 shadow-sm' : 'border-2 border-dashed border-emerald-900/10 dark:border-white/10'
              } ${index < golden ? 'ring-4 ring-amber-400' : ''}`}
            >
              {has && sticker.emoji}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function OutfitCard({ progress, stage, onOutfit }: { progress: Progress; stage: number; onOutfit: (outfit: string) => void }) {
  return (
    <section className={CARD}>
      <h2 className="font-display text-xl font-bold">Verkleed je tijger</h2>
      <div className="mt-4 grid grid-cols-3 sm:grid-cols-5 gap-2">
        {[{ id: '', name: 'Niets', stickers: 0 }, ...OUTFITS].map(({ id, name, stickers }) => {
          const open = progress.goalDays >= stickers;
          const selected = progress.outfit === id;
          return open ? (
            <button
              key={id}
              onClick={() => onOutfit(id)}
              aria-pressed={selected}
              className={`flex flex-col items-center p-2 rounded-2xl text-sm font-semibold ${
                selected ? 'bg-emerald-700 text-white' : 'bg-emerald-900/5 hover:bg-emerald-900/10 dark:bg-white/5 dark:hover:bg-white/10'
              }`}
            >
              <Tiger stage={stage} outfit={id} className="w-16 h-16" /> {name}
            </button>
          ) : (
            <p key={id} className="flex flex-col items-center p-2 text-sm text-center text-stone-500 dark:text-stone-400">
              <span className="w-16 h-16 flex items-center justify-center"><Lock className="w-6 h-6" /></span> bij {stickers} {stickers === 1 ? 'sticker' : 'stickers'}
            </p>
          );
        })}
      </div>
    </section>
  );
}
