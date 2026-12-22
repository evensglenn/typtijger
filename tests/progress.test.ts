import { describe, expect, it } from 'vitest';
import {
  accuracyOf, applyRace, applyRound, charFromKey, charKey, emptyProgress, isPassed, isUnlocked, lessonProgress, normalizeProgress,
  practicedLetters, raceOpponent, recommendedLesson, roundsToPass, shownStage, starsFor, tigerStage, weakKeys, wpmOf, MAX_RECENT_ROUNDS,
} from '../src/progress';
import type { LessonProgress, Progress, RoundStats } from '../src/types';

const round = (lessonId: number, chars: number, errors: number, ms = 60000): RoundStats =>
  ({ lessonId, chars, errors, bestStreak: 0, ms, asked: { f: chars }, missed: errors ? { f: errors } : {} });

const lesson = (partial: Partial<LessonProgress>): LessonProgress =>
  ({ stars: 0, bestWpm: 0, bestAccuracy: 0, rounds: 0, roundsWithStar: 0, roundsWithTwoStars: 0, ...partial });

const withLessons = (lessons: Record<string, Partial<LessonProgress>>): Progress => ({
  ...emptyProgress(),
  lessons: Object.fromEntries(Object.entries(lessons).map(([id, l]) => [id, lesson(l)])),
});

describe('sterren en snelheid', () => {
  it('geeft sterren enkel op nauwkeurigheid', () => {
    expect([84.9, 85, 92, 96.9, 97].map(starsFor)).toEqual([0, 1, 2, 2, 3]);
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

  it('vraagt 2 rondes met twee sterren', () => {
    expect(isUnlocked(withLessons({ '1': { stars: 3, roundsWithTwoStars: 1, roundsWithStar: 1 } }), 2)).toBe(false);
    expect(isUnlocked(withLessons({ '1': { stars: 2, roundsWithTwoStars: 2, roundsWithStar: 2 } }), 2)).toBe(true);
  });

  it('of 4 rondes met minstens één ster', () => {
    expect(isUnlocked(withLessons({ '1': { stars: 1, roundsWithStar: 3 } }), 2)).toBe(false);
    expect(isUnlocked(withLessons({ '1': { stars: 1, roundsWithStar: 4 } }), 2)).toBe(true);
  });

  it('les 4 gaat pas open na Herhaling 1', () => {
    const passed = { stars: 3, roundsWithTwoStars: 2, roundsWithStar: 2 };
    const p = withLessons({ '1': passed, '2': passed, '3': passed });
    expect(isUnlocked(p, 101)).toBe(true);
    expect(isUnlocked(p, 4)).toBe(false);
    expect(recommendedLesson(p)).toBe(101);
  });

  it('zegt hoeveel goede rondes er nog nodig zijn', () => {
    expect(roundsToPass(emptyProgress(), 1)).toBe(2);
    expect(roundsToPass(withLessons({ '1': { roundsWithTwoStars: 1, roundsWithStar: 1 } }), 1)).toBe(1);
    expect(roundsToPass(withLessons({ '1': { roundsWithStar: 3 } }), 1)).toBe(1);
    expect(roundsToPass(withLessons({ '1': { roundsWithTwoStars: 5, roundsWithStar: 9 } }), 1)).toBe(0);
  });

  it('meldt een nieuw vrijgespeelde les één keer, na de tweede goede ronde', () => {
    const first = applyRound(emptyProgress(), round(1, 100, 5), 1);
    expect(first.result.stars).toBe(2);
    expect(first.result.unlockedLessonId).toBeNull();
    const second = applyRound(first.progress, round(1, 100, 0), 2);
    expect(second.result.unlockedLessonId).toBe(2);
    expect(applyRound(second.progress, round(1, 100, 0), 3).result.unlockedLessonId).toBeNull();
  });

  it('opent na les 3 de eerste herhaling', () => {
    const p = withLessons({ '1': { roundsWithTwoStars: 2 }, '2': { roundsWithTwoStars: 2 }, '3': { roundsWithTwoStars: 1, stars: 2 } });
    expect(applyRound(p, round(3, 100, 0), 1).result.unlockedLessonId).toBe(101);
  });

  it('raadt de eerste open les aan die nog niet gehaald is', () => {
    expect(recommendedLesson(emptyProgress())).toBe(1);
    expect(recommendedLesson(withLessons({ '1': { roundsWithTwoStars: 2 } }))).toBe(2);
  });
});

describe('voortgang van vóór v1.2.0', () => {
  it('wie toen al ⭐⭐ had, heeft die les gehaald', () => {
    const old = { ...emptyProgress(), lessons: { '1': { stars: 2, bestWpm: 0, bestAccuracy: 0, rounds: 1, roundsWithStar: 1 } } } as unknown as Progress;
    expect(lessonProgress(old, 1).roundsWithTwoStars).toBe(2);
    expect(isPassed(old, 1)).toBe(true);
  });

  it('wie ver zat, moet eerst Herhaling 1 doen', () => {
    const lessons = Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(id => [String(id), { stars: 3, bestWpm: 0, bestAccuracy: 0, rounds: 1, roundsWithStar: 1 }]));
    const old = normalizeProgress({ lessons } as never);
    expect(isUnlocked(old, 3)).toBe(true);
    expect(isUnlocked(old, 101)).toBe(true);
    expect(isUnlocked(old, 4)).toBe(false);
    expect(recommendedLesson(old)).toBe(101);
  });

  it('de tijger krimpt niet door de nieuwe drempels', () => {
    // 27 sterren was in v1.1 een sterke tijger (fase 6); met de nieuwe drempels zou dat fase 5 zijn
    const lessons = Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map(id => [String(id), { stars: 3, bestWpm: 0, bestAccuracy: 0, rounds: 1, roundsWithStar: 1 }]));
    const old = normalizeProgress({ lessons } as never);
    expect(tigerStage(27)).toBe(5);
    expect(old.bestStage).toBe(6);
    expect(shownStage(old)).toBe(6);
  });
});

describe('ronde verwerken', () => {
  it('houdt de beste resultaten bij en telt rondes', () => {
    let p = applyRound(emptyProgress(), round(1, 100, 0, 60000), 1).progress;
    p = applyRound(p, round(1, 100, 20, 30000), 2).progress;
    expect(p.lessons['1']).toEqual(lesson({ stars: 3, bestWpm: 40, bestAccuracy: 100, rounds: 2, roundsWithStar: 1, roundsWithTwoStars: 1 }));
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

  it('kent de toetsen die het vaakst mislopen', () => {
    const p = { ...emptyProgress(), missedKeys: { [charKey('u')]: 9, [charKey('r')]: 4, [charKey('a')]: 1 } };
    expect(weakKeys(p)).toEqual(['u', 'r']);
  });
});

describe('moeilijke toetsen', () => {
  const typed = (asked: Record<string, number>, missed: Record<string, number>, lessonId = 6): RoundStats =>
    ({ lessonId, chars: 40, errors: Object.values(missed).reduce((a, b) => a + b, 0), bestStreak: 0, ms: 60000, asked, missed });
  const play = (rounds: RoundStats[], start = emptyProgress()) => rounds.reduce((p, r, i) => applyRound(p, r, i).progress, start);

  it('kijkt naar het foutpercentage, niet naar het aantal fouten', () => {
    // De e ging 3 keer mis op 60, de u 3 keer op 6
    expect(weakKeys(play([typed({ e: 60, u: 6 }, { e: 3, u: 3 })]))).toEqual(['u']);
  });

  it('vergeet een toets die ondertussen vlot gaat, ook met veel oude fouten', () => {
    const start = { ...emptyProgress(), missedKeys: { [charKey('u')]: 90 } };
    const hard = play([typed({ u: 8 }, { u: 5 })], start);
    expect(weakKeys(hard)).toEqual(['u']);
    expect(weakKeys(play(Array.from({ length: 8 }, () => typed({ u: 8 }, {})), hard))).toEqual([]);
  });

  it('één vergissing is nog geen moeilijke toets, en spatie en hoofdletters tellen niet', () => {
    expect(weakKeys(play([typed({ u: 4, ' ': 5, A: 4 }, { u: 1, ' ': 4, A: 4 })]))).toEqual([]);
  });

  it('de oefening op maat verandert niets aan de leerlijn of de tijger', () => {
    const start = withLessons({ '1': { rounds: 1, stars: 3 } });
    const { progress, result } = applyRound(start, typed({ f: 20 }, {}, 200), 1);
    expect(progress.lessons).toEqual(start.lessons);
    expect(progress.recentRounds[0].lessonId).toBe(200);
    expect([result.unlockedLessonId, result.isBestWpm]).toEqual([null, false]);
  });

  it('kent enkel de letters uit geoefende lessen', () => {
    expect(practicedLetters(emptyProgress())).toEqual([]);
    expect(practicedLetters(withLessons({ '1': { rounds: 1 }, '2': { rounds: 1 } }))).toEqual(['f', 'j', 'd', 'k']);
  });
});

describe('tijger', () => {
  it('groeit in 10 fases op het totaal aantal sterren (max 63)', () => {
    expect([0, 2, 3, 7, 12, 18, 26, 35, 45, 54, 55, 62, 63].map(tigerStage)).toEqual([0, 0, 1, 2, 3, 4, 5, 6, 7, 7, 8, 8, 9]);
  });

  it('de kroon vraagt meer dan alle letterlessen en hun herhalingen', () => {
    expect(tigerStage(17 * 3)).toBe(7);
  });

  it('meldt een nieuwe fase na een ronde en onthoudt ze', () => {
    const p = withLessons({ '1': { stars: 3 }, '2': { stars: 3 } });
    const { progress, result } = applyRound(p, round(3, 100, 0), 1);
    expect([result.stageBefore, result.stageAfter]).toEqual([1, 2]);
    expect(progress.bestStage).toBe(2);
  });
});

describe('oude of onvolledige gegevens', () => {
  it('vult ontbrekende velden aan', () => {
    expect(normalizeProgress(undefined)).toEqual(emptyProgress());
    expect(normalizeProgress({ settings: { sound: false } } as never).settings).toEqual({ roundLength: 'kort', sound: false });
  });
});

describe('race', () => {
  it('loopt eerst tegen je gewone snelheid en daarna tegen je record', () => {
    const start = emptyProgress();
    expect(raceOpponent(start)).toBe(5);
    const first = applyRace(start, round(401, 60, 0, 72000)); // 10 per minuut
    expect(first.result).toMatchObject({ wpm: 10, won: true, firstRace: true });
    expect(raceOpponent(first.progress)).toBe(10);
    const slower = applyRace(first.progress, round(401, 60, 2, 90000));
    expect(slower.result).toMatchObject({ won: false, firstRace: false });
    expect(raceOpponent(slower.progress)).toBe(10);
  });

  it('telt niet mee voor sterren, dagdoel of recente rondes', () => {
    const { progress } = applyRace(emptyProgress(), round(401, 60, 0));
    expect([shownStage(progress), progress.days, progress.recentRounds]).toEqual([0, {}, []]);
  });
});
