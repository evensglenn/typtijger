import { describe, expect, it } from 'vitest';
import { fallTime, isGameOver, startGame, tick, typeLetter, wordPicker, type GameState, type WordPicker } from '../src/game';
import { lettersUpTo } from '../src/lessons';
import { applyGame, emptyProgress, gameBest, GAME_ID, totalStars, typicalWpm } from '../src/progress';

const queue = (...words: string[]): WordPicker => () => words.shift() ?? null;
const type = (state: GameState, text: string) => [...text].reduce((s, key) => typeLetter(s, key).state, state);

/** Vast toeval, zodat een test altijd hetzelfde resultaat geeft */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

describe('woordenregen', () => {
  it('de eerste letter kiest een woord, daarna typ je dat af', () => {
    let state = tick(startGame(), 700, 10, queue('kat'));
    state = tick(state, state.words[0].fallMs * 0.6, 10, queue('vis'));
    expect(state.words.map(w => w.text)).toEqual(['kat', 'vis']);
    state = type(state, 'v');
    expect(typeLetter(state, 'k').outcome).toBe('wrong');
    expect(typeLetter(state, 'i').outcome).toBe('hit');
    state = type(state, 'is');
    expect(state.words.map(w => w.text)).toEqual(['kat']);
    expect([state.caught, state.targetId]).toEqual([1, null]);
  });

  it('een woord op de grond kost een hartje, na drie is het gedaan', () => {
    let state = startGame();
    for (let i = 0; i < 3; i++) {
      state = tick(state, 700, 10, queue('kat'));
      state = type(state, 'k');
      state = tick(state, state.words[0].fallMs, 10, queue());
      expect([state.hearts, state.targetId]).toEqual([2 - i, null]);
    }
    expect(isGameOver(state)).toBe(true);
    expect(tick(state, 5000, 10, queue('vis'))).toBe(state);
  });

  it('valt trager voor een trage typer en voor een lang woord', () => {
    expect(fallTime(4, 5, 1)).toBeGreaterThan(fallTime(4, 15, 1));
    expect(fallTime(7, 5, 1)).toBeGreaterThan(fallTime(3, 5, 1));
  });

  it('gebruikt enkel gekende letters, en nooit twee keer dezelfde beginletter', () => {
    for (const lessonId of [1, 2, 3, 6, 13]) {
      const known = lettersUpTo(lessonId);
      const next = wordPicker(known, [], 10);
      for (let i = 0; i < 100; i++) {
        const word = next([known[0]]);
        expect(word).not.toBeNull();
        expect(word![0]).not.toBe(known[0]);
        expect([...word!].every(char => known.includes(char))).toBe(true);
        expect(word!.length).toBeLessThanOrEqual(7);
      }
      expect(next(known)).toBeNull();
    }
  });

  it('duurt voor elk niveau lang genoeg om leuk te zijn, en stopt ook ooit', () => {
    for (const [wpm, lessonId] of [[4, 1], [4, 3], [8, 6], [15, 13], [40, 13]]) {
      for (let seed = 1; seed <= 10; seed++) {
        const random = seeded(seed * 1000);
        const next = wordPicker(lettersUpTo(lessonId), [], wpm, random);
        const msPerKey = 60000 / (5 * wpm);
        let state = startGame();
        let untilKey = 1000;
        let ms = 0;
        for (; ms < 15 * 60000 && !isGameOver(state); ms += 50) {
          state = tick(state, 50, wpm, next, random);
          untilKey -= 50;
          const target = state.words.find(w => w.id === state.targetId) ?? state.words[0];
          if (untilKey <= 0 && target) {
            const typed = typeLetter(state, target.text[target.typed]);
            state = typed.state;
            // Na een woord kijkt het kind eerst even naar het volgende
            untilKey = msPerKey + (typed.outcome === 'caught' ? 1000 : 0);
          }
        }
        expect(isGameOver(state)).toBe(true);
        expect(ms).toBeGreaterThan(60000);
        expect(ms).toBeLessThan(8 * 60000);
        expect(state.caught).toBeGreaterThanOrEqual(10);
      }
    }
  });
});

describe('record van woordenregen', () => {
  it('bewaart het beste spel, zonder sterren voor de tijger', () => {
    const progress = applyGame(applyGame(emptyProgress(), 12), 8);
    expect(gameBest(progress)).toBe(12);
    expect(progress.lessons[String(GAME_ID)].rounds).toBe(2);
    expect(totalStars(progress)).toBe(0);
    expect(progress.recentRounds).toEqual([]);
  });

  it('neemt de middelste snelheid van de laatste 5 rondes', () => {
    const recentRounds = [6, 40, 7, 5, 8, 99].map(wpm => ({ lessonId: 1, accuracy: 100, wpm, stars: 3, at: 1 }));
    expect(typicalWpm({ ...emptyProgress(), recentRounds })).toBe(7);
    expect(typicalWpm(emptyProgress())).toBe(5);
  });
});
