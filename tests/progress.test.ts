import { describe, expect, it } from 'vitest';
import {
  accuracyOf, applyRound, charFromKey, charKey, emptyProgress, isUnlocked, normalizeProgress,
  recommendedLesson, starsFor, tigerStage, wpmOf, MAX_RECENT_ROUNDS,
} from '../src/progress';
import type { Progress, RoundStats } from '../src/types';

const round = (lessonId: number, chars: number, errors: number, ms = 60000): RoundStats =>
  ({ lessonId, chars, errors, ms, missed: errors ? { f: errors } : {} });

const withLesson = (id: number, stars: number, roundsWithStar = 0): Progress => ({
  ...emptyProgress(),
  lessons: { [String(id)]: { stars, bestWpm: 0, bestAccuracy: 0, rounds: roundsWithStar, roundsWithStar } },
});

describe('sterren en snelheid', () => {
  it('geeft sterren enkel op nauwkeurigheid', () => {
    expect(starsFor(84.9)).toBe(0);
    expect(starsFor(85)).toBe(1);
    expect(starsFor(92)).toBe(2);
    expect(starsFor(96.9)).toBe(2);
    expect(starsFor(97)).toBe(3);
  });

  it('rondt nauwkeurigheid naar beneden af', () => {
    expect(accuracyOf(100, 0)).toBe(100);
    expect(accuracyOf(97, 3)).toBe(97);
    expect(accuracyOf(96, 3)).toBe(96.9);
    expect(accuracyOf(0, 0)).toBe(0);
  });

  it('rekent 5 tekens per woord', () => {
    expect(wpmOf(50, 60000)).toBe(10);
    expect(wpmOf(50, 0)).toBe(0);
  });
});

describe('lessen vrijspelen', () => {
  it('les 1 is altijd open, les 2 nog niet', () => {
    expect(isUnlocked(emptyProgress(), 1)).toBe(true);
    expect(isUnlocked(emptyProgress(), 2)).toBe(false);
  });

  it('opent de volgende les met twee sterren', () => {
    expect(isUnlocked(withLesson(1, 1), 2)).toBe(false);
    expect(isUnlocked(withLesson(1, 2), 2)).toBe(true);
  });

  it('opent de volgende les ook na 3 rondes met minstens één ster', () => {
    expect(isUnlocked(withLesson(1, 1, 2), 2)).toBe(false);
    expect(isUnlocked(withLesson(1, 1, 3), 2)).toBe(true);
  });

  it('meldt een nieuw vrijgespeelde les één keer', () => {
    const first = applyRound(emptyProgress(), round(1, 100, 5), 1);
    expect(first.result.stars).toBe(2);
    expect(first.result.unlockedLessonId).toBe(2);
    const again = applyRound(first.progress, round(1, 100, 0), 2);
    expect(again.result.unlockedLessonId).toBeNull();
  });

  it('raadt de eerste open les met minder dan twee sterren aan', () => {
    expect(recommendedLesson(emptyProgress())).toBe(1);
    expect(recommendedLesson(withLesson(1, 3))).toBe(2);
  });
});

describe('ronde verwerken', () => {
  it('houdt de beste resultaten bij en telt rondes', () => {
    let p = applyRound(emptyProgress(), round(1, 100, 0, 60000), 1).progress;
    p = applyRound(p, round(1, 100, 20, 30000), 2).progress;
    expect(p.lessons['1']).toEqual({ stars: 3, bestWpm: 40, bestAccuracy: 100, rounds: 2, roundsWithStar: 1 });
  });

  it('een eerste ronde is geen record, een snellere tweede wel', () => {
    const first = applyRound(emptyProgress(), round(1, 100, 0, 60000), 1);
    expect(first.result.isBestWpm).toBe(false);
    expect(applyRound(first.progress, round(1, 100, 0, 30000), 2).result.isBestWpm).toBe(true);
  });

  it('telt foute toetsen op en bewaart maximaal 20 rondes', () => {
    let p = emptyProgress();
    for (let i = 0; i < 25; i++) p = applyRound(p, round(1, 100, 2), i).progress;
    expect(p.missedKeys[charKey('f')]).toBe(50);
    expect(p.recentRounds).toHaveLength(MAX_RECENT_ROUNDS);
    expect(p.recentRounds[0].at).toBe(24);
  });

  it('bewaart tekens als code, zodat een punt geen probleem is in Firestore', () => {
    expect(charKey('.')).toBe('46');
    expect(charFromKey('46')).toBe('.');
  });
});

describe('tijger', () => {
  it('groeit in 10 fases op het totaal aantal sterren', () => {
    expect([0, 1, 2, 5, 9, 14, 20, 27, 34, 41, 42, 47, 48].map(tigerStage)).toEqual([0, 0, 1, 2, 3, 4, 5, 6, 7, 7, 8, 8, 9]);
  });

  it('de kroon (42) en de gouden legende (48) vragen ook de laatste drie lessen', () => {
    expect(tigerStage(13 * 3)).toBe(7);
  });

  it('meldt een nieuwe fase na een ronde', () => {
    const p: Progress = { ...emptyProgress(), lessons: { '1': { stars: 3, bestWpm: 0, bestAccuracy: 0, rounds: 1, roundsWithStar: 1 }, '2': { stars: 1, bestWpm: 0, bestAccuracy: 0, rounds: 1, roundsWithStar: 1 } } };
    const { result } = applyRound(p, round(3, 100, 0), 1);
    expect([result.stageBefore, result.stageAfter]).toEqual([1, 2]);
  });
});

describe('oude of onvolledige gegevens', () => {
  it('vult ontbrekende velden aan', () => {
    expect(normalizeProgress(undefined)).toEqual(emptyProgress());
    expect(normalizeProgress({ settings: { sound: false } } as never).settings).toEqual({ roundLength: 'kort', sound: false });
  });
});
