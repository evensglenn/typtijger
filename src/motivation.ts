// Dagdoel, weekoverzicht, stickers en accessoires voor de tijger.
// Een gemiste dag kost nooit iets: we tellen enkel wat er wél gebeurde.

import type { GoalResult, Progress } from './types';

/** Zoveel getypte rondes per dag is het dagdoel */
export const ROUNDS_PER_DAY = 3;
/** Zoveel dagen met een gehaald dagdoel is een goede week: drie dagen missen mag */
export const DAYS_PER_WEEK = 4;
/** Oudere dagen vergeten we: de weekkaart toont enkel deze week */
export const MAX_DAYS = 14;

/** Elke dag met een gehaald dagdoel geeft de volgende sticker */
export const STICKERS = [
  { emoji: '🐸', name: 'kikker' }, { emoji: '🦋', name: 'vlinder' }, { emoji: '🐒', name: 'aap' }, { emoji: '🦜', name: 'papegaai' },
  { emoji: '🐢', name: 'schildpad' }, { emoji: '🐍', name: 'slang' }, { emoji: '🐘', name: 'olifant' }, { emoji: '🍌', name: 'banaan' },
  { emoji: '🦒', name: 'giraf' }, { emoji: '🐊', name: 'krokodil' }, { emoji: '🌺', name: 'bloem' }, { emoji: '🦓', name: 'zebra' },
  { emoji: '🦛', name: 'nijlpaard' }, { emoji: '🐝', name: 'bij' }, { emoji: '🦩', name: 'flamingo' }, { emoji: '🦎', name: 'hagedis' },
  { emoji: '🍍', name: 'ananas' }, { emoji: '🦁', name: 'leeuw' }, { emoji: '🐞', name: 'lieveheersbeestje' }, { emoji: '🦥', name: 'luiaard' },
  { emoji: '🦏', name: 'neushoorn' }, { emoji: '🌴', name: 'palmboom' }, { emoji: '🦚', name: 'pauw' }, { emoji: '🐆', name: 'luipaard' },
  { emoji: '🥥', name: 'kokosnoot' }, { emoji: '🦍', name: 'gorilla' }, { emoji: '🦉', name: 'uil' }, { emoji: '🌈', name: 'regenboog' },
  { emoji: '🐉', name: 'draak' }, { emoji: '🏆', name: 'beker' },
];

/** Accessoires voor de tijger, met het aantal stickers waarbij ze opengaan */
export const OUTFITS = [
  { id: 'strik', name: 'Strik', stickers: 1 },
  { id: 'bloem', name: 'Bloem', stickers: 3 },
  { id: 'pet', name: 'Pet', stickers: 6 },
  { id: 'zonnebril', name: 'Zonnebril', stickers: 10 },
  { id: 'sjaal', name: 'Sjaal', stickers: 14 },
  { id: 'feesthoed', name: 'Feesthoed', stickers: 18 },
  { id: 'koptelefoon', name: 'Koptelefoon', stickers: 24 },
  { id: 'piratenhoed', name: 'Piratenhoed', stickers: 30 },
];

/** De dag volgens de klok van het toestel, bv. 2026-03-09 */
export function dayKey(date: Date): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

export const roundsOn = (progress: Progress, date: Date) => progress.days[dayKey(date)] ?? 0;

/** Tel een getypte ronde mee voor het dagdoel */
export function countRound(progress: Progress, now: number): { progress: Progress; goal: GoalResult } {
  const key = dayKey(new Date(now));
  const roundsToday = (progress.days[key] ?? 0) + 1;
  const reached = roundsToday === ROUNDS_PER_DAY;
  const goalDays = progress.goalDays + (reached ? 1 : 0);
  const days = Object.fromEntries(
    Object.entries({ ...progress.days, [key]: roundsToday }).sort(([a], [b]) => b.localeCompare(a)).slice(0, MAX_DAYS),
  );
  return {
    progress: { ...progress, days, goalDays },
    goal: {
      roundsToday,
      sticker: reached ? STICKERS[(goalDays - 1) % STICKERS.length] : null,
      outfit: reached ? (OUTFITS.find(outfit => outfit.stickers === goalDays) ?? null) : null,
    },
  };
}

export interface WeekDay {
  key: string;
  label: string;
  rounds: number;
  done: boolean;
  isToday: boolean;
  isFuture: boolean;
}

const DAY_LABELS = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];

/** Deze week, van maandag tot zondag */
export function weekOf(progress: Progress, today: Date): WeekDay[] {
  const todayKey = dayKey(today);
  const sinceMonday = (today.getDay() + 6) % 7;
  return DAY_LABELS.map((label, index) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - sinceMonday + index);
    const key = dayKey(date);
    const rounds = progress.days[key] ?? 0;
    return { key, label, rounds, done: rounds >= ROUNDS_PER_DAY, isToday: key === todayKey, isFuture: key > todayKey };
  });
}
