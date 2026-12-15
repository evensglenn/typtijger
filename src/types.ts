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
}

export interface RecentRound {
  lessonId: number;
  accuracy: number;
  wpm: number;
  stars: number;
  /** Tijdstip in milliseconden */
  at: number;
}

/** Alles wat per kind in Firestore staat (document users/{uid}) */
export interface Progress {
  lessons: Record<string, LessonProgress>;
  settings: { roundLength: RoundLength; sound: boolean };
  /** Aantal fouten per gevraagd teken, met de tekencode als sleutel */
  missedKeys: Record<string, number>;
  recentRounds: RecentRound[];
  /** Hoogste tijgerfase ooit bereikt: de tijger krimpt nooit */
  bestStage: number;
}

export interface RoundStats {
  lessonId: number;
  chars: number;
  errors: number;
  /** Tijd van de eerste tot de laatste aanslag */
  ms: number;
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
}
