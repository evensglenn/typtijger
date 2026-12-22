import { LESSONS, lessonIndex, lettersUpTo, nextLessonId, previousLessonId, RACE_LESSON } from './lessons';
import { countRound } from './motivation';
import type { KeyCount, LessonProgress, Progress, RaceResult, RoundResult, RoundStats } from './types';

export const MAX_RECENT_ROUNDS = 20;

export const emptyProgress = (): Progress => ({
  lessons: {},
  settings: { roundLength: 'kort', sound: true },
  missedKeys: {},
  recentRounds: [],
  bestStage: 0,
  days: {},
  goalDays: 0,
  outfit: '',
});

const emptyLesson = (): LessonProgress => ({ stars: 0, bestWpm: 0, bestAccuracy: 0, rounds: 0, roundsWithStar: 0, roundsWithTwoStars: 0 });

export function lessonProgress(progress: Progress, lessonId: number): LessonProgress {
  const saved = progress.lessons[String(lessonId)];
  return {
    ...emptyLesson(),
    ...saved,
    // Voortgang van vóór v1.2.0 telde dit nog niet: wie toen ⭐⭐ had, was er al door
    roundsWithTwoStars: saved?.roundsWithTwoStars ?? (saved && saved.stars >= 2 ? ROUNDS_TO_PASS_WITH_TWO_STARS : 0),
  };
}

/** Een les is "gehaald" na 2 rondes met ⭐⭐, of 4 rondes met minstens ⭐ */
export const ROUNDS_TO_PASS_WITH_TWO_STARS = 2;
export const ROUNDS_TO_PASS_WITH_ONE_STAR = 4;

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

export function isPassed(progress: Progress, lessonId: number): boolean {
  const lp = lessonProgress(progress, lessonId);
  return lp.roundsWithTwoStars >= ROUNDS_TO_PASS_WITH_TWO_STARS || lp.roundsWithStar >= ROUNDS_TO_PASS_WITH_ONE_STAR;
}

/** Hoeveel goede rondes (⭐⭐) er nog nodig zijn om deze les te halen */
export function roundsToPass(progress: Progress, lessonId: number): number {
  const lp = lessonProgress(progress, lessonId);
  return Math.max(0, Math.min(ROUNDS_TO_PASS_WITH_TWO_STARS - lp.roundsWithTwoStars, ROUNDS_TO_PASS_WITH_ONE_STAR - lp.roundsWithStar));
}

/** De eerste les is altijd open; elke volgende les (of herhaling) pas als de vorige gehaald is */
export function isUnlocked(progress: Progress, lessonId: number): boolean {
  const previous = previousLessonId(lessonId);
  return previous === null || isPassed(progress, previous);
}

/** De les waar het kind best verder oefent: de eerste open les die nog niet gehaald is */
export function recommendedLesson(progress: Progress): number {
  const open = LESSONS.filter(lesson => isUnlocked(progress, lesson.id));
  const todo = open.find(lesson => !isPassed(progress, lesson.id));
  return (todo ?? open[open.length - 1]).id;
}

/** Elke oudere ronde telt minder mee, zodat een toets die nu vlot gaat snel uit de lijst verdwijnt */
const OLDER_ROUND_WEIGHT = 0.85;
/** Vanaf dit aandeel fouten noemen we een toets moeilijk */
const WEAK_RATE = 0.08;

/** Letters die het kind nu moeilijk vindt, de lastigste eerst: volgens het foutpercentage in de recente rondes */
export function weakKeys(progress: Progress, count = 4): string[] {
  const isLetter = (char: string) => /^[a-z]$/.test(char);

  if (!progress.recentRounds.some(round => round.keys)) {
    // Voortgang van vóór v1.2.1: enkel het totaal aantal fouten is gekend
    return Object.entries(progress.missedKeys)
      .map(([key, misses]) => ({ char: charFromKey(key), misses }))
      .filter(({ char, misses }) => isLetter(char) && misses >= 2)
      .sort((a, b) => b.misses - a.misses)
      .slice(0, count)
      .map(({ char }) => char);
  }

  const totals: Record<string, { asked: number; missed: number; rawMissed: number }> = {};
  progress.recentRounds.forEach((round, age) => {
    const weight = OLDER_ROUND_WEIGHT ** age;
    for (const [key, { asked, missed }] of Object.entries(round.keys ?? {})) {
      const total = (totals[key] ??= { asked: 0, missed: 0, rawMissed: 0 });
      // Vijf keer mis op dezelfde plaats weegt niet zwaarder dan één keer per gevraagde letter
      const misses = Math.min(missed, asked);
      total.asked += weight * asked;
      total.missed += weight * misses;
      total.rawMissed += misses;
    }
  });
  return Object.entries(totals)
    .map(([key, total]) => ({
      char: charFromKey(key),
      rawMissed: total.rawMissed,
      // + 2: een toets die nog maar een paar keer gevraagd werd, springt niet meteen bovenaan
      rate: total.missed / (total.asked + 2),
    }))
    .filter(({ char, rawMissed, rate }) => isLetter(char) && rawMissed >= 2 && rate >= WEAK_RATE)
    .sort((a, b) => b.rate - a.rate)
    .slice(0, count)
    .map(({ char }) => char);
}

/** Alle letters uit de lessen die het kind al minstens één keer oefende */
export function practicedLetters(progress: Progress): string[] {
  const practiced = LESSONS.filter(lesson => lessonProgress(progress, lesson.id).rounds > 0);
  return practiced.length > 0 ? lettersUpTo(practiced[practiced.length - 1].id) : [];
}

export const totalStars = (progress: Progress) =>
  Object.values(progress.lessons).reduce((sum, lesson) => sum + (lesson?.stars ?? 0), 0);

// De eerste 21 lessen x 3 sterren = 63, dus goud. De lessen van v1.2.8 geven nog 15 extra sterren,
// maar de drempels bleven gelijk: zo komt goud niet plots verder weg te liggen.
export const TIGER_STAGES = [
  { minStars: 0, name: 'Pasgeboren welpje' },
  { minStars: 3, name: 'Nieuwsgierig welpje' },
  { minStars: 7, name: 'Speels welpje' },
  { minStars: 12, name: 'Dappere welp' },
  { minStars: 18, name: 'Jonge tijger' },
  { minStars: 26, name: 'Snelle tijger' },
  { minStars: 35, name: 'Sterke tijger' },
  { minStars: 45, name: 'Wijze tijger' },
  { minStars: 55, name: 'Koning van de jungle' },
  { minStars: 63, name: 'Gouden legende' },
];

/** Drempels van v1.1 (16 lessen), enkel om de bereikte fase van toen te bewaren */
const STAGE_THRESHOLDS_V1_1 = [0, 2, 5, 9, 14, 20, 27, 34, 42, 48];

const stageFor = (stars: number, thresholds: number[]) => thresholds.filter(min => stars >= min).length - 1;

/** Fase 0 tot 9 (index in TIGER_STAGES) volgens de sterren alleen */
export function tigerStage(stars: number): number {
  return stageFor(stars, TIGER_STAGES.map(stage => stage.minStars));
}

/** De fase die de tijger toont: hij krimpt nooit, ook niet als de drempels wijzigen */
export const shownStage = (progress: Progress) => Math.max(progress.bestStage, tigerStage(totalStars(progress)));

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
    roundsWithTwoStars: before.roundsWithTwoStars + (stars >= 2 ? 1 : 0),
  };

  const missedKeys = { ...progress.missedKeys };
  for (const [char, count] of Object.entries(stats.missed)) {
    const key = charKey(char);
    missedKeys[key] = (missedKeys[key] ?? 0) + count;
  }

  const keys: Record<string, KeyCount> = {};
  for (const [char, asked] of Object.entries(stats.asked)) {
    keys[charKey(char)] = { asked, missed: stats.missed[char] ?? 0 };
  }

  // De oefening op maat en de verhaaltjes horen niet bij de leerlijn: enkel de toetsen en de recente rondes tellen
  const isExtra = lessonIndex(stats.lessonId) < 0;

  const withRound: Progress = {
    ...progress,
    lessons: isExtra ? progress.lessons : { ...progress.lessons, [String(stats.lessonId)]: updatedLesson },
    missedKeys,
    recentRounds: [{ lessonId: stats.lessonId, accuracy, wpm, stars, at: now, keys }, ...progress.recentRounds].slice(0, MAX_RECENT_ROUNDS),
  };
  const stageBefore = shownStage(progress);
  const { progress: next, goal } = countRound({ ...withRound, bestStage: shownStage(withRound) }, now);

  const following = nextLessonId(stats.lessonId);
  const unlockedLessonId =
    following !== null && !isUnlocked(progress, following) && isUnlocked(next, following) ? following : null;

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
      stageBefore,
      stageAfter: next.bestStage,
      goal,
    },
  };
}

/**
 * Woordenregen bewaart zijn record als een "les" zonder sterren. Zo past het in de
 * bestaande Firestore-regels en telt het niet mee voor de tijger of de leerlijn.
 */
export const GAME_ID = 400;

export const gameBest = (progress: Progress) => lessonProgress(progress, GAME_ID).bestScore ?? 0;

export function applyGame(progress: Progress, caught: number): Progress {
  const before = lessonProgress(progress, GAME_ID);
  const updated: LessonProgress = { ...before, rounds: before.rounds + 1, bestScore: Math.max(before.bestScore ?? 0, caught) };
  return { ...progress, lessons: { ...progress.lessons, [String(GAME_ID)]: updated } };
}

/** Snelheidsrecord van de race, bewaard zoals dat van Woordenregen. 0 = nog nooit geracet. */
export const raceBest = (progress: Progress) => lessonProgress(progress, RACE_LESSON.id).bestWpm;

/** De tegenstander: je eigen record, of bij de eerste race je gewone snelheid */
export const raceOpponent = (progress: Progress) => Math.max(3, raceBest(progress) || typicalWpm(progress));

export function applyRace(progress: Progress, stats: RoundStats): { progress: Progress; result: RaceResult } {
  const before = lessonProgress(progress, RACE_LESSON.id);
  const wpm = wpmOf(stats.chars, stats.ms);
  const updated: LessonProgress = { ...before, rounds: before.rounds + 1, bestWpm: Math.max(before.bestWpm, wpm) };
  return {
    progress: { ...progress, lessons: { ...progress.lessons, [String(RACE_LESSON.id)]: updated } },
    result: { wpm, opponent: raceOpponent(progress), won: wpm > raceOpponent(progress), firstRace: before.rounds === 0, errors: stats.errors },
  };
}

/** Gewone snelheid van het kind nu: de middelste van de laatste 5 rondes */
export function typicalWpm(progress: Progress): number {
  const speeds = progress.recentRounds.slice(0, 5).map(round => round.wpm).sort((a, b) => a - b);
  return speeds.length > 0 ? speeds[Math.floor(speeds.length / 2)] : 5;
}

/** Voortgang uit Firestore aanvullen met standaardwaarden (oude of onvolledige documenten) */
export function normalizeProgress(data: Partial<Progress> | undefined): Progress {
  const base = emptyProgress();
  return {
    lessons: data?.lessons ?? base.lessons,
    settings: { ...base.settings, ...data?.settings },
    missedKeys: data?.missedKeys ?? base.missedKeys,
    recentRounds: Array.isArray(data?.recentRounds) ? data.recentRounds : base.recentRounds,
    // Voortgang van vóór v1.2.0: de fase van toen bewaren, zodat de tijger niet krimpt
    bestStage:
      typeof data?.bestStage === 'number'
        ? data.bestStage
        : stageFor(totalStars({ ...base, lessons: data?.lessons ?? {} }), STAGE_THRESHOLDS_V1_1),
    // Vanaf v1.2.7
    days: data?.days ?? base.days,
    goalDays: data?.goalDays ?? base.goalDays,
    outfit: data?.outfit ?? base.outfit,
  };
}
