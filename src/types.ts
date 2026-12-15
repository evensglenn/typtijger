export type ThemePreference = 'light' | 'dark' | 'auto';
export type RoundLength = 'kort' | 'normaal' | 'lang';
/** Hoeveel hulp het schermtoetsenbord geeft */
export type HintLevel = 'alles' | 'kleuren' | 'geen';

export interface UserSettings {
  playerName: string;
  roundLength: RoundLength;
  hints: HintLevel;
  theme: ThemePreference;
  /** Alle lessen openzetten, ook zonder de vorige te halen */
  unlockAll: boolean;
}

export interface LessonProgress {
  stars: number;
  bestWpm: number;
  bestAccuracy: number;
  rounds: number;
}

export interface PlayerProgress {
  name: string;
  lastPlayed: number;
  lastLesson: number;
  lessons: Record<number, LessonProgress>;
}

export interface RoundResult {
  lessonId: number;
  chars: number;
  errors: number;
  accuracy: number;
  wpm: number;
  seconds: number;
  stars: number;
  /** Tekens die minstens één keer mis gingen, met aantal fouten */
  missedKeys: Record<string, number>;
  isBestWpm: boolean;
  unlockedNext: boolean;
}
