import { LESSONS } from './lessons';
import type { LessonProgress, Progress, RoundResult, RoundStats } from './types';

export const MAX_RECENT_ROUNDS = 20;

export const emptyProgress = (): Progress => ({
  lessons: {},
  settings: { roundLength: 'kort', sound: true },
  missedKeys: {},
  recentRounds: [],
});

const emptyLesson = (): LessonProgress => ({ stars: 0, bestWpm: 0, bestAccuracy: 0, rounds: 0, roundsWithStar: 0 });

export const lessonProgress = (progress: Progress, lessonId: number): LessonProgress =>
  ({ ...emptyLesson(), ...progress.lessons[String(lessonId)] });

/** Sterren enkel op nauwkeurigheid: eerst juist, dan pas snel */
export function starsFor(accuracy: number): number {
  if (accuracy >= 97) return 3;
  if (accuracy >= 92) return 2;
  if (accuracy >= 85) return 1;
  return 0;
}

/** Percentage juiste aanslagen, afgerond naar beneden (96,9% is geen 97%) */
export function accuracyOf(chars: number, errors: number): number {
  if (chars === 0) return 0;
  return Math.floor((chars / (chars + errors)) * 1000) / 10;
}

/** Woorden per minuut, met de gebruikelijke 5 tekens per woord */
export function wpmOf(chars: number, ms: number): number {
  if (ms <= 0) return 0;
  return Math.round((chars / 5 / (ms / 60000)) * 10) / 10;
}

/** Les 1 is altijd open; daarna: de vorige les met ⭐⭐, of 3 rondes met minstens ⭐ */
export function isUnlocked(progress: Progress, lessonId: number): boolean {
  if (lessonId <= 1) return true;
  const previous = lessonProgress(progress, lessonId - 1);
  return previous.stars >= 2 || previous.roundsWithStar >= 3;
}

/** De les waar het kind best verder oefent: de eerste open les met minder dan ⭐⭐ */
export function recommendedLesson(progress: Progress): number {
  const open = LESSONS.filter(lesson => isUnlocked(progress, lesson.id));
  const todo = open.find(lesson => lessonProgress(progress, lesson.id).stars < 2);
  return (todo ?? open[open.length - 1]).id;
}

export const totalStars = (progress: Progress) =>
  Object.values(progress.lessons).reduce((sum, lesson) => sum + (lesson?.stars ?? 0), 0);

export const TIGER_STAGES = [
  { minStars: 0, name: 'Pasgeboren welpje' },
  { minStars: 2, name: 'Nieuwsgierig welpje' },
  { minStars: 5, name: 'Speels welpje' },
  { minStars: 9, name: 'Dappere welp' },
  { minStars: 14, name: 'Jonge tijger' },
  { minStars: 20, name: 'Snelle tijger' },
  { minStars: 27, name: 'Sterke tijger' },
  { minStars: 34, name: 'Wijze tijger' },
  { minStars: 42, name: 'Koning van de jungle' },
  { minStars: 48, name: 'Gouden legende' },
];

/** Fase 0 tot 9 (index in TIGER_STAGES) */
export function tigerStage(stars: number): number {
  let stage = 0;
  TIGER_STAGES.forEach((s, index) => {
    if (stars >= s.minStars) stage = index;
  });
  return stage;
}

export const charKey = (char: string) => String(char.codePointAt(0));
export const charFromKey = (key: string) => String.fromCodePoint(Number(key));

/** Verwerk een afgewerkte ronde in de voortgang */
export function applyRound(progress: Progress, stats: RoundStats, now: number): { progress: Progress; result: RoundResult } {
  const accuracy = accuracyOf(stats.chars, stats.errors);
  const wpm = wpmOf(stats.chars, stats.ms);
  const stars = starsFor(accuracy);
  const before = lessonProgress(progress, stats.lessonId);

  const updatedLesson: LessonProgress = {
    stars: Math.max(before.stars, stars),
    bestWpm: Math.max(before.bestWpm, wpm),
    bestAccuracy: Math.max(before.bestAccuracy, accuracy),
    rounds: before.rounds + 1,
    roundsWithStar: before.roundsWithStar + (stars >= 1 ? 1 : 0),
  };

  const missedKeys = { ...progress.missedKeys };
  for (const [char, count] of Object.entries(stats.missed)) {
    const key = charKey(char);
    missedKeys[key] = (missedKeys[key] ?? 0) + count;
  }

  const next: Progress = {
    ...progress,
    lessons: { ...progress.lessons, [String(stats.lessonId)]: updatedLesson },
    missedKeys,
    recentRounds: [{ lessonId: stats.lessonId, accuracy, wpm, stars, at: now }, ...progress.recentRounds].slice(0, MAX_RECENT_ROUNDS),
  };

  const nextLessonId = stats.lessonId + 1;
  const unlockedLessonId =
    nextLessonId <= LESSONS.length && !isUnlocked(progress, nextLessonId) && isUnlocked(next, nextLessonId) ? nextLessonId : null;

  return {
    progress: next,
    result: {
      stats,
      accuracy,
      wpm,
      stars,
      // Een eerste ronde is geen "record": er was nog niets om te verbeteren
      isBestWpm: before.rounds > 0 && wpm > before.bestWpm,
      unlockedLessonId,
      stageBefore: tigerStage(totalStars(progress)),
      stageAfter: tigerStage(totalStars(next)),
    },
  };
}

/** Voortgang uit Firestore aanvullen met standaardwaarden (oude of onvolledige documenten) */
export function normalizeProgress(data: Partial<Progress> | undefined): Progress {
  const base = emptyProgress();
  return {
    lessons: data?.lessons ?? base.lessons,
    settings: { ...base.settings, ...data?.settings },
    missedKeys: data?.missedKeys ?? base.missedKeys,
    recentRounds: Array.isArray(data?.recentRounds) ? data.recentRounds : base.recentRounds,
  };
}
