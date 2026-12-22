export type RoundLength = 'kort' | 'normaal' | 'lang';

export interface LessonProgress {
  stars: number;
  bestWpm: number;
  bestAccuracy: number;
  rounds: number;
  /** Rondes met minstens één ster (na 4 gaat de volgende les toch open) */
  roundsWithStar: number;
  /** Rondes met minstens twee sterren (na 2 gaat de volgende les open) */
  roundsWithTwoStars: number;
  /** Enkel bij Woordenregen: meeste woorden in één spel */
  bestScore?: number;
}

/** Hoe vaak een toets gevraagd werd en hoeveel keer dat misliep */
export interface KeyCount {
  asked: number;
  missed: number;
}

export interface RecentRound {
  lessonId: number;
  accuracy: number;
  wpm: number;
  stars: number;
  /** Tijdstip in milliseconden */
  at: number;
  /** Cijfers per toets, met de tekencode als sleutel (ontbreekt bij rondes van vóór v1.2.1) */
  keys?: Record<string, KeyCount>;
}

/** Alles wat per kind in Firestore staat (document users/{uid}) */
export interface Progress {
  lessons: Record<string, LessonProgress>;
  settings: { roundLength: RoundLength; sound: boolean };
  /** Alle fouten ooit per teken, met de tekencode als sleutel. Enkel nog gebruikt zolang geen enkele recente ronde `keys` heeft. */
  missedKeys: Record<string, number>;
  recentRounds: RecentRound[];
  /** Hoogste tijgerfase ooit bereikt: de tijger krimpt nooit */
  bestStage: number;
  /** Getypte rondes per dag (sleutel zoals 2026-03-09), enkel de laatste dagen */
  days: Record<string, number>;
  /** Aantal dagen waarop het dagdoel gehaald werd: elke dag een sticker */
  goalDays: number;
  /** Accessoire dat de tijger draagt (id uit OUTFITS), of leeg */
  outfit: string;
}

/** Wat een ronde opleverde voor het dagdoel */
export interface GoalResult {
  roundsToday: number;
  /** Net verdiend met deze ronde */
  sticker: { emoji: string; name: string } | null;
  outfit: { id: string; name: string } | null;
}

export interface RoundStats {
  lessonId: number;
  chars: number;
  errors: number;
  /** Langste reeks juiste aanslagen na elkaar */
  bestStreak: number;
  /** Tijd van de eerste tot de laatste aanslag */
  ms: number;
  /** Hoe vaak elk teken in de tekst stond */
  asked: Record<string, number>;
  /** Fouten per gevraagd teken */
  missed: Record<string, number>;
}

export interface RoundResult {
  stats: RoundStats;
  accuracy: number;
  wpm: number;
  stars: number;
  isBestWpm: boolean;
  unlockedLessonId: number | null;
  stageBefore: number;
  stageAfter: number;
  goal: GoalResult;
}

export interface RaceResult {
  wpm: number;
  /** Snelheid van de grijze tijger */
  opponent: number;
  won: boolean;
  firstRace: boolean;
  errors: number;
}
