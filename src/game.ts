// Woordenregen: woorden vallen naar beneden, typ ze voor ze de grond raken.
// Enkel de spelregels, zonder scherm of klok, zodat alles te testen is.

import { WORDS } from './words';

export const START_HEARTS = 3;
export const LANES = 4;
/** Langere woorden passen niet in een baan op een klein scherm */
const MAX_WORD_LENGTH = 7;
/** Eerste woord snel, daarna volgt een nieuw woord na dit deel van de valtijd */
const SPAWN_AFTER = 0.6;
/** Pauze voor een nieuw woord als het scherm leeg is */
const EMPTY_PAUSE_MS = 700;
/** Tijd om een woord te zien en de eerste toets te zoeken */
const LOOK_MS = 1500;
/** Bij het begin krijgt een kind ruim dubbel de tijd die het nodig heeft */
const START_SLACK = 2.2;
const MIN_FALL_MS = 2500;

export interface FallingWord {
  id: number;
  text: string;
  typed: number;
  lane: number;
  /** 0 = bovenaan, 1 = op de grond */
  y: number;
  fallMs: number;
}

export interface GameState {
  words: FallingWord[];
  /** Het woord dat het kind nu aan het typen is */
  targetId: number | null;
  caught: number;
  hearts: number;
  /** 1 bij het begin, zakt bij elk gevangen woord: kleiner = sneller */
  tempo: number;
  sinceSpawn: number;
  nextId: number;
}

export type GameOutcome = 'hit' | 'caught' | 'wrong';
/** Geeft een woord dat met geen van deze letters begint, of null als dat er niet is */
export type WordPicker = (usedFirstLetters: string[]) => string | null;

export const startGame = (): GameState => ({
  words: [], targetId: null, caught: 0, hearts: START_HEARTS, tempo: 1, sinceSpawn: 0, nextId: 1,
});

export const isGameOver = (state: GameState) => state.hearts <= 0;

/** Hoe lang een woord valt, op maat van de snelheid van het kind */
export function fallTime(length: number, wpm: number, tempo: number): number {
  const msPerChar = 60000 / (5 * Math.max(3, wpm));
  return Math.max(MIN_FALL_MS, (LOOK_MS + length * msPerChar) * START_SLACK * tempo);
}

const pick = <T>(items: T[], random: () => number): T => items[Math.floor(random() * items.length)];

/** Laat de tijd `ms` vooruitgaan: woorden vallen, raken de grond, en er komen nieuwe bij */
export function tick(state: GameState, ms: number, wpm: number, nextWord: WordPicker, random = Math.random): GameState {
  if (isGameOver(state)) return state;
  const moved = state.words.map(word => ({ ...word, y: word.y + ms / word.fallMs }));
  const words = moved.filter(word => word.y < 1);
  const landed = moved.length - words.length;
  const hearts = Math.max(0, state.hearts - landed);
  // Na een gemist woord gaat het even trager, zodat het kind kan bekomen
  const tempo = landed > 0 ? Math.min(1, state.tempo * 1.1) : state.tempo;
  const next: GameState = {
    ...state,
    words,
    hearts,
    tempo,
    targetId: words.some(word => word.id === state.targetId) ? state.targetId : null,
    sinceSpawn: state.sinceSpawn + ms,
  };
  if (hearts === 0) return next;

  const newest = words[words.length - 1];
  const due = newest ? next.sinceSpawn >= newest.fallMs * SPAWN_AFTER : next.sinceSpawn >= EMPTY_PAUSE_MS;
  const freeLanes = Array.from({ length: LANES }, (_, lane) => lane).filter(lane => !words.some(word => word.lane === lane));
  if (!due || freeLanes.length === 0) return next;
  // Elke beginletter komt maar één keer voor, zodat duidelijk is welk woord je typt
  const text = nextWord(words.map(word => word.text[0]));
  if (!text) return next;
  const word: FallingWord = { id: state.nextId, text, typed: 0, lane: pick(freeLanes, random), y: 0, fallMs: fallTime(text.length, wpm, tempo) };
  return { ...next, words: [...words, word], nextId: state.nextId + 1, sinceSpawn: 0 };
}

/** De eerste letter kiest een woord, daarna typ je dat woord af */
export function typeLetter(state: GameState, key: string): { state: GameState; outcome: GameOutcome } {
  const target = state.words.find(word => word.id === state.targetId) ?? state.words.find(word => word.text[0] === key);
  if (isGameOver(state) || !target || target.text[target.typed] !== key) return { state, outcome: 'wrong' };
  if (target.typed + 1 === target.text.length) {
    return {
      outcome: 'caught',
      state: {
        ...state,
        words: state.words.filter(word => word.id !== target.id),
        targetId: null,
        caught: state.caught + 1,
        tempo: state.tempo * 0.97,
      },
    };
  }
  return {
    outcome: 'hit',
    state: {
      ...state,
      targetId: target.id,
      words: state.words.map(word => (word.id === target.id ? { ...word, typed: word.typed + 1 } : word)),
    },
  };
}

/** Het woord waarvoor nu een hint past: het gekozen woord, anders het laagste */
export const currentWord = (state: GameState): FallingWord | undefined =>
  state.words.find(word => word.id === state.targetId) ?? [...state.words].sort((a, b) => b.y - a.y)[0];

/** Woorden met enkel gekende letters; met te weinig letters voor woorden vallen er letterreeksjes */
export function wordPicker(known: string[], weak: string[], wpm: number, random = Math.random): WordPicker {
  const allowed = new Set(known);
  const words = WORDS.filter(word => word.length > 1 && word.length <= MAX_WORD_LENGTH && [...word].every(char => allowed.has(char)));
  // Wie nog traag typt, krijgt eerst korte woorden
  const short = words.filter(word => word.length <= 4);
  const pool = wpm < 8 && short.length >= 8 ? short : words;
  return used => {
    const free = (word: string) => !used.includes(word[0]);
    if (pool.length >= 8) {
      const options = pool.filter(free);
      const weakOptions = options.filter(word => weak.some(char => word.includes(char)));
      if (weakOptions.length >= 3 && random() < 0.4) return pick(weakOptions, random);
      return options.length > 0 ? pick(options, random) : null;
    }
    const first = known.filter(free);
    if (first.length === 0) return null;
    return pick(first, random) + Array.from({ length: 1 + Math.floor(random() * 2) }, () => pick(known, random)).join('');
  };
}
