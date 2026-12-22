import type { RoundStats } from './types';

// Eén ronde typen: na een fout ga je pas verder met de juiste toets (geen Backspace nodig).

export interface TypingState {
  text: string;
  /** Positie van het volgende teken */
  pos: number;
  errors: number;
  /** Posities waar minstens één fout gebeurde (die kleuren we na het typen anders) */
  errorPositions: number[];
  /** Fouten per gevraagd teken */
  missed: Record<string, number>;
  /** Juiste aanslagen na elkaar, nu en op zijn best */
  streak: number;
  bestStreak: number;
  startedAt: number | null;
  lastAt: number | null;
}

export type KeyOutcome = 'correct' | 'wrong' | 'done';

export const startTyping = (text: string): TypingState => ({
  text,
  pos: 0,
  errors: 0,
  errorPositions: [],
  missed: {},
  streak: 0,
  bestStreak: 0,
  startedAt: null,
  lastAt: null,
});

export const isDone = (state: TypingState) => state.pos >= state.text.length;

export function typeKey(state: TypingState, key: string, now: number): { state: TypingState; outcome: KeyOutcome } {
  if (isDone(state)) return { state, outcome: 'done' };
  const expected = state.text[state.pos];
  const startedAt = state.startedAt ?? now;

  if (key !== expected) {
    return {
      outcome: 'wrong',
      state: {
        ...state,
        startedAt,
        lastAt: now,
        errors: state.errors + 1,
        streak: 0,
        errorPositions: state.errorPositions.includes(state.pos) ? state.errorPositions : [...state.errorPositions, state.pos],
        missed: { ...state.missed, [expected]: (state.missed[expected] ?? 0) + 1 },
      },
    };
  }

  const streak = state.streak + 1;
  const next = { ...state, startedAt, lastAt: now, pos: state.pos + 1, streak, bestStreak: Math.max(state.bestStreak, streak) };
  return { state: next, outcome: isDone(next) ? 'done' : 'correct' };
}

export function roundStats(state: TypingState, lessonId: number): RoundStats {
  const asked: Record<string, number> = {};
  for (const char of state.text) asked[char] = (asked[char] ?? 0) + 1;
  return {
    lessonId,
    chars: state.text.length,
    errors: state.errors,
    bestStreak: state.bestStreak,
    ms: state.startedAt !== null && state.lastAt !== null ? state.lastAt - state.startedAt : 0,
    asked,
    missed: state.missed,
  };
}

/** Nauwkeurigheid tot nu toe, voor de live weergave */
export function liveAccuracy(state: TypingState): number {
  const total = state.pos + state.errors;
  return total === 0 ? 100 : Math.round((state.pos / total) * 100);
}
