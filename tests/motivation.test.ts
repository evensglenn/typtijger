import { describe, expect, it } from 'vitest';
import { countRound, dayKey, MAX_DAYS, OUTFITS, STICKERS, weekOf } from '../src/motivation';
import { applyGame, emptyProgress, normalizeProgress } from '../src/progress';
import type { Progress } from '../src/types';

const at = (day: number, hour = 16) => new Date(2026, 2, day, hour).getTime();
const play = (progress: Progress, times: number, when: number) => {
  for (let i = 0; i < times; i++) progress = countRound(progress, when).progress;
  return progress;
};

describe('dagdoel', () => {
  it('geeft precies één sticker per dag, bij de derde ronde', () => {
    const two = play(emptyProgress(), 2, at(9));
    expect(two.goalDays).toBe(0);
    const third = countRound(two, at(9));
    expect(third.goal).toEqual({ roundsToday: 3, sticker: STICKERS[0], outfit: OUTFITS[0] });
    const fourth = countRound(third.progress, at(9));
    expect(fourth.goal.sticker).toBeNull();
    expect(fourth.progress.goalDays).toBe(1);
  });

  it('een nieuwe dag begint om middernacht op de klok van het toestel', () => {
    const late = play(emptyProgress(), 2, at(9, 23));
    expect(countRound(late, at(10, 0)).goal.roundsToday).toBe(1);
    expect(dayKey(new Date(2026, 2, 9, 0, 5))).toBe('2026-03-09');
  });

  it('een gemiste dag kost geen stickers', () => {
    expect(play(play(emptyProgress(), 3, at(2)), 3, at(20)).goalDays).toBe(2);
  });

  it('onthoudt enkel de laatste dagen en begint na een vol album opnieuw', () => {
    let progress = emptyProgress();
    for (let day = 1; day <= 31; day++) progress = play(progress, 3, at(day));
    expect(Object.keys(progress.days)).toHaveLength(MAX_DAYS);
    expect(progress.days['2026-03-31']).toBe(3);
    expect(progress.goalDays).toBe(31);
    expect(countRound(play(progress, 2, new Date(2026, 3, 1).getTime()), new Date(2026, 3, 1).getTime()).goal.sticker).toBe(STICKERS[1]);
  });

  it('Woordenregen telt niet mee', () => {
    expect(applyGame(emptyProgress(), 9).days).toEqual({});
  });

  it('vult oude voortgang aan', () => {
    expect(normalizeProgress({ lessons: {} })).toMatchObject({ days: {}, goalDays: 0, outfit: '' });
  });
});

describe('weekoverzicht', () => {
  it('loopt van maandag tot zondag, ook op zondag en rond het zomeruur', () => {
    const progress = play(play(emptyProgress(), 3, at(23)), 1, at(29));
    const week = weekOf(progress, new Date(2026, 2, 29, 16));
    expect(week.map(day => day.key)).toEqual(['23', '24', '25', '26', '27', '28', '29'].map(d => `2026-03-${d}`));
    expect(week[0]).toMatchObject({ label: 'ma', done: true });
    expect(week[6]).toMatchObject({ rounds: 1, done: false, isToday: true });
  });
});
