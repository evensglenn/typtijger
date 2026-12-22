import { motion } from 'motion/react';
import { Lock, Repeat } from 'lucide-react';
import { LESSONS, lessonLabel, type Lesson } from '../lessons';
import { pathLine, pathPoints, ROW_HEIGHT } from '../path';
import { isPassed, lessonProgress } from '../progress';
import type { Progress } from '../types';
import { Stars } from './Stars';
import { Tiger } from './Tiger';

/** Elke rij eindigt met een herhaling */
const ROWS = LESSONS.reduce<number[]>((rows, lesson, i) => {
  if (i === 0 || LESSONS[i - 1].kind === 'review') rows.push(0);
  rows[rows.length - 1]++;
  return rows;
}, []);
const POINTS = pathPoints(ROWS);
const HEIGHT = ROWS.length * ROW_HEIGHT;

/** Kort opschrift in de cirkel */
function symbol(lesson: Lesson) {
  if (lesson.kind === 'review') return <Repeat className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2.5} />;
  if (lesson.kind === 'capitals') return 'Aa';
  if (lesson.kind === 'sentences') return 'Abc.';
  if (lesson.kind === 'numbers') return `${lesson.newKeys[0]}-${lesson.newKeys[4]}`;
  return lesson.newKeys.join(' ');
}

export function LessonPath({
  progress,
  currentId,
  stage,
  unlocked,
  onStart,
}: {
  progress: Progress;
  /** De les waar het kind nu zit: daar staat de tijger */
  currentId: number;
  /** Fase van de tijger, of null voor een gast */
  stage: number | null;
  unlocked: (lessonId: number) => boolean;
  onStart: (lessonId: number) => void;
}) {
  const current = LESSONS.findIndex(lesson => lesson.id === currentId);

  return (
    <div className="relative" style={{ height: HEIGHT }}>
      <svg
        viewBox={`0 0 100 ${HEIGHT}`}
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full overflow-visible"
        fill="none"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d={pathLine(POINTS)} vectorEffect="non-scaling-stroke" strokeWidth={16} className="stroke-emerald-900/10 dark:stroke-emerald-100/10" />
        {current > 0 && (
          <path d={pathLine(POINTS.slice(0, current + 1))} vectorEffect="non-scaling-stroke" strokeWidth={16} className="stroke-amber-300 dark:stroke-amber-900" />
        )}
      </svg>

      <ol>
        {LESSONS.map((lesson, i) => {
          const open = unlocked(lesson.id);
          const passed = isPassed(progress, lesson.id);
          const { stars, rounds } = lessonProgress(progress, lesson.id);
          const isCurrent = i === current;
          const color = isCurrent
            ? 'bg-orange-500 text-white ring-4 ring-orange-200 dark:ring-orange-900'
            : passed
              ? 'bg-emerald-700 text-white'
              : open
                ? 'bg-white text-emerald-800 dark:bg-stone-800 dark:text-emerald-200'
                : 'bg-[#e3ebdc] text-stone-500 dark:bg-[#1c2a21] dark:text-stone-400 cursor-not-allowed';
          const name = lesson.kind === 'review' ? lesson.title : `${lessonLabel(lesson.id)}: ${lesson.title}`;
          return (
            <li key={lesson.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${POINTS[i].x}%`, top: POINTS[i].y }}>
              <motion.button
                whileTap={open ? { scale: 0.93 } : undefined}
                disabled={!open}
                onClick={() => onStart(lesson.id)}
                aria-label={`${name}, ${!open ? 'nog op slot' : rounds > 0 ? `${stars} van 3 sterren` : 'nog niet geoefend'}`}
                aria-current={isCurrent ? 'step' : undefined}
                title={name}
                className={`relative w-14 h-14 sm:w-[4.5rem] sm:h-[4.5rem] rounded-full flex items-center justify-center font-mono text-lg sm:text-xl font-bold shadow-sm ${color}`}
              >
                {symbol(lesson)}
                {!open && (
                  <span className="absolute -right-0.5 -bottom-0.5 rounded-full p-1 bg-white dark:bg-stone-800">
                    <Lock className="w-3 h-3" />
                  </span>
                )}
              </motion.button>
              {isCurrent && stage !== null && <Tiger stage={stage} outfit={progress.outfit} className="absolute -top-6 -left-4 w-10 h-10 sm:w-12 sm:h-12 pointer-events-none" />}
              {rounds > 0 && (
                <span className="absolute top-full left-1/2 -translate-x-1/2 mt-1 px-1.5 py-0.5 rounded-full bg-white/90 dark:bg-stone-900/90 flex" aria-hidden="true">
                  <Stars count={stars} className="w-3.5 h-3.5" />
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
