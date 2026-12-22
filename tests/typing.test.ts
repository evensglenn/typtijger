import { describe, expect, it } from 'vitest';
import { liveAccuracy, roundStats, startTyping, typeKey } from '../src/typing';
import { looksLikeQwerty, strokeFor } from '../src/keyboard';

describe('typen', () => {
  it('gaat pas verder met de juiste toets en telt fouten', () => {
    let s = startTyping('fj');
    let r = typeKey(s, 'd', 1000);
    expect(r.outcome).toBe('wrong');
    expect(r.state.pos).toBe(0);
    r = typeKey(r.state, 'd', 1100);
    r = typeKey(r.state, 'f', 1200);
    expect(r.outcome).toBe('correct');
    r = typeKey(r.state, 'j', 3000);
    expect(r.outcome).toBe('done');
    s = r.state;
    expect(s.errors).toBe(2);
    expect(s.errorPositions).toEqual([0]);
    expect(roundStats(s, 1)).toEqual({ lessonId: 1, chars: 2, errors: 2, bestStreak: 2, ms: 2000, asked: { f: 1, j: 1 }, missed: { f: 2 } });
    expect(liveAccuracy(s)).toBe(50);
  });

  it('telt juiste aanslagen na elkaar, een fout begint opnieuw', () => {
    let s = startTyping('fjfjf');
    const streaks = [...'fjfxjf'].map((key, i) => (s = typeKey(s, key, i).state).streak);
    expect(streaks).toEqual([1, 2, 3, 0, 1, 2]);
    expect(s.bestStreak).toBe(3);
  });

  it('negeert toetsen na het einde', () => {
    const done = typeKey(startTyping('a'), 'a', 1).state;
    expect(typeKey(done, 'b', 2)).toEqual({ state: done, outcome: 'done' });
  });
});

describe('toetsenbord', () => {
  it('weet welke vinger en welke Shift bij een teken horen', () => {
    expect(strokeFor('f')?.key.finger).toBe('L2');
    expect(strokeFor('m')?.key.finger).toBe('R5');
    expect(strokeFor(' ')?.key.id).toBe('space');
    expect(strokeFor('A')?.shiftKey?.id).toBe('shiftRight');
    expect(strokeFor('J')?.shiftKey?.id).toBe('shiftLeft');
    expect(strokeFor('.')).toMatchObject({ key: { base: ';' }, shiftKey: { id: 'shiftLeft' } });
  });

  it('herkent een toestel dat op QWERTY staat', () => {
    expect(looksLikeQwerty('KeyQ', 'q')).toBe(true);
    expect(looksLikeQwerty('KeyQ', 'a')).toBe(false);
    expect(looksLikeQwerty('KeyF', 'f')).toBe(false);
    expect(looksLikeQwerty('Semicolon', ';')).toBe(true);
  });
});
