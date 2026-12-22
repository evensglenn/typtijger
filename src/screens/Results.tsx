import { useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowRight, List, RotateCcw, Trophy, Unlock } from 'lucide-react';
import { DayGoal } from '../components/DayGoal';
import { Stars } from '../components/Stars';
import { Tiger } from '../components/Tiger';
import { keyName } from '../keyboard';
import { getLesson, lessonLabel, nextLessonId } from '../lessons';
import { TIGER_STAGES } from '../progress';
import { sounds } from '../sound';
import type { RoundResult } from '../types';

const MESSAGES = [
  'Probeer het nog eens rustig. Eerst juist, dan pas snel!',
  'Goed bezig! Nog wat oefenen en je haalt twee sterren.',
  'Knap! Je vingers vinden de weg al goed.',
  'Perfect! Echte tijgervingers! 🐯',
];

const PRIMARY_BUTTON = 'inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-bold';
const SECONDARY_BUTTON =
  'inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-stone-800 hover:bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white font-bold';
const ENTER_HINT = <span className="text-xs opacity-70">(Enter)</span>;

export function Results({
  result,
  showTiger,
  outfit,
  sound,
  canContinue,
  roundsToGo,
  onRetry,
  onNext,
  onHome,
}: {
  result: RoundResult;
  /** Niet bij gasten: daar wordt niets bewaard */
  showTiger: boolean;
  outfit: string;
  sound: boolean;
  /** Is er een volgende les, en is die open? */
  canContinue: boolean;
  /** Goede rondes die nog nodig zijn voor de volgende les (0 = gehaald) */
  roundsToGo: number;
  onRetry: () => void;
  onNext: () => void;
  onHome: () => void;
}) {
  const lesson = getLesson(result.stats.lessonId);
  const stageUp = showTiger && result.stageAfter > result.stageBefore;
  const sticker = showTiger ? result.goal.sticker : null;
  const missed = Object.entries(result.stats.missed).sort((a, b) => b[1] - a[1]).slice(0, 5);

  useEffect(() => {
    if (result.stars === 3 || stageUp || sticker) {
      confetti({ particleCount: 140, spread: 80, origin: { y: 0.6 }, colors: ['#f97316', '#fbbf24', '#ffffff', '#431407'] });
      if (sound) sounds.party();
    }
  }, [result, stageUp, sticker, sound]);

  // Net een les vrijgespeeld? Dan is die les de logische volgende stap, anders nog een ronde
  const nextFirst = canContinue && result.unlockedLessonId !== null;

  // Enter = de oranje knop, zodat je niet naar de muis hoeft te grijpen
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      // Staat de focus op een knop, dan drukt Enter die knop zelf al in
      if (event.key === 'Enter' && !(event.target instanceof HTMLButtonElement)) (nextFirst ? onNext : onRetry)();
      if (event.key === 'Escape') onHome();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onRetry, onNext, onHome, nextFirst]);

  const nextButton = canContinue && (
    <button onClick={onNext} className={nextFirst ? PRIMARY_BUTTON : SECONDARY_BUTTON}>
      Volgende les <ArrowRight className="w-5 h-5" /> {nextFirst && ENTER_HINT}
    </button>
  );

  return (
    <section className="glass rounded-3xl p-6 sm:p-8 space-y-6 text-center">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-stone-400">{lesson.kind === 'review' ? lesson.title : `${lessonLabel(lesson.id)}: ${lesson.title}`}</p>
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-3 flex justify-center">
          <Stars count={result.stars} className="w-14 h-14" />
        </motion.div>
        <p className="mt-3 font-display text-xl font-bold">{MESSAGES[result.stars]}</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Stat label="Juist" value={`${result.accuracy}%`} />
        <Stat label="Woorden per minuut" value={String(Math.round(result.wpm))} />
        <Stat label="Juist op rij" value={String(result.stats.bestStreak)} />
      </div>

      {result.isBestWpm && (
        <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200 font-bold">
          <Trophy className="w-5 h-5" /> Nieuw record voor deze les!
        </p>
      )}

      {result.unlockedLessonId !== null && (
        <p className="flex items-center justify-center gap-2 font-bold text-emerald-600 dark:text-emerald-400">
          <Unlock className="w-5 h-5" /> {getLesson(result.unlockedLessonId).kind === 'review' ? `${getLesson(result.unlockedLessonId).title} is open` : `${lessonLabel(result.unlockedLessonId)} is open: ${getLesson(result.unlockedLessonId).title}`}
        </p>
      )}

      {roundsToGo > 0 && nextLessonId(lesson.id) !== null && (
        <p className="font-semibold text-stone-600 dark:text-stone-300">
          Nog {roundsToGo} goede {roundsToGo === 1 ? 'ronde' : 'rondes'} tot {lessonLabel(nextLessonId(lesson.id)!).toLowerCase()}
        </p>
      )}

      {sticker ? (
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex items-center justify-center gap-4 rounded-2xl bg-emerald-900/5 dark:bg-white/5 p-4 text-left">
          <span className="text-5xl" role="img" aria-label={sticker.name}>{sticker.emoji}</span>
          <div>
            <p className="font-display text-lg font-bold">Dagdoel gehaald! Een nieuwe sticker.</p>
            {result.goal.outfit && <p className="text-stone-600 dark:text-stone-300">Nieuw voor je tijger: {result.goal.outfit.name.toLowerCase()}. Kijk bij Ik.</p>}
          </div>
          {result.goal.outfit && <Tiger stage={result.stageAfter} outfit={result.goal.outfit.id} className="w-20 h-20 shrink-0" />}
        </motion.div>
      ) : (
        showTiger && <DayGoal rounds={result.goal.roundsToday} className="justify-center w-full" />
      )}

      {stageUp && (
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="rounded-2xl bg-orange-50 dark:bg-orange-950/30 p-4">
          <Tiger stage={result.stageAfter} outfit={outfit} className="w-28 h-28 mx-auto" />
          <p className="font-display text-lg font-bold">Je tijger is gegroeid!</p>
          <p className="text-stone-600 dark:text-stone-300">Hij is nu een {TIGER_STAGES[result.stageAfter].name.toLowerCase()}.</p>
        </motion.div>
      )}

      {missed.length > 0 && (
        <div>
          <p className="text-sm text-stone-500 dark:text-stone-400 mb-2">Deze toetsen gingen soms mis:</p>
          <div className="flex flex-wrap justify-center gap-2">
            {missed.map(([char, count]) => (
              <span key={char} className="px-3 py-1 rounded-lg bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 font-mono font-bold">
                {keyName(char)} <span className="opacity-60 text-xs">×{count}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        {nextFirst && nextButton}
        <button onClick={onRetry} className={nextFirst ? SECONDARY_BUTTON : PRIMARY_BUTTON}>
          <RotateCcw className="w-5 h-5" /> Nog eens {!nextFirst && ENTER_HINT}
        </button>
        {!nextFirst && nextButton}
        <button onClick={onHome} className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 font-bold">
          <List className="w-5 h-5" /> Alle lessen
        </button>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-stone-100 dark:bg-stone-800/60 p-3">
      <p className="font-display text-2xl sm:text-3xl font-extrabold tabular-nums">{value}</p>
      <p className="text-xs text-stone-500 dark:text-stone-400">{label}</p>
    </div>
  );
}
