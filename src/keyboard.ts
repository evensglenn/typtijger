// Belgisch AZERTY-toetsenbord (Mac-indeling) met de vinger die elke toets aanslaat.
// Letters, komma en punt staan op Mac en pc op dezelfde plaats; enkel de bovenste rij verschilt.

export type Finger = 'L5' | 'L4' | 'L3' | 'L2' | 'T' | 'R2' | 'R3' | 'R4' | 'R5';

export interface KeyDef {
  id: string;
  base: string;
  shift?: string;
  finger: Finger;
  /** Breedte in toetseenheden (standaard 1) */
  width?: number;
  /** Speciale toets zonder teken (Tab, Shift, ...) */
  label?: string;
  /** Voelstreepje (f en j) */
  bump?: boolean;
}

const k = (base: string, shift: string, finger: Finger, extra: Partial<KeyDef> = {}): KeyDef => ({
  id: base,
  base,
  shift,
  finger,
  ...extra,
});

const special = (id: string, label: string, finger: Finger, width: number): KeyDef => ({
  id,
  base: '',
  label,
  finger,
  width,
});

export const KEYBOARD_ROWS: KeyDef[][] = [
  [
    k('@', '#', 'L5'), k('&', '1', 'L5'), k('é', '2', 'L4'), k('"', '3', 'L3'), k("'", '4', 'L2'),
    k('(', '5', 'L2'), k('§', '6', 'R2'), k('è', '7', 'R2'), k('!', '8', 'R3'), k('ç', '9', 'R4'),
    k('à', '0', 'R5'), k(')', '°', 'R5'), k('-', '_', 'R5'), special('backspace', '⌫', 'R5', 2),
  ],
  [
    special('tab', 'Tab', 'L5', 1.5),
    k('a', 'A', 'L5'), k('z', 'Z', 'L4'), k('e', 'E', 'L3'), k('r', 'R', 'L2'), k('t', 'T', 'L2'),
    k('y', 'Y', 'R2'), k('u', 'U', 'R2'), k('i', 'I', 'R3'), k('o', 'O', 'R4'), k('p', 'P', 'R5'),
    k('^', '¨', 'R5'), k('$', '*', 'R5'), special('enter', '⏎', 'R5', 1.5),
  ],
  [
    special('caps', 'Caps', 'L5', 1.75),
    k('q', 'Q', 'L5'), k('s', 'S', 'L4'), k('d', 'D', 'L3'), k('f', 'F', 'L2', { bump: true }), k('g', 'G', 'L2'),
    k('h', 'H', 'R2'), k('j', 'J', 'R2', { bump: true }), k('k', 'K', 'R3'), k('l', 'L', 'R4'), k('m', 'M', 'R5'),
    k('ù', '%', 'R5'), k('`', '£', 'R5'), special('enter2', '', 'R5', 1.25),
  ],
  [
    special('shiftLeft', 'Shift', 'L5', 1.25),
    k('<', '>', 'L5'), k('w', 'W', 'L5'), k('x', 'X', 'L4'), k('c', 'C', 'L3'), k('v', 'V', 'L2'),
    k('b', 'B', 'L2'), k('n', 'N', 'R2'), k(',', '?', 'R2'), k(';', '.', 'R3'), k(':', '/', 'R4'),
    k('=', '+', 'R5'), special('shiftRight', 'Shift', 'R5', 2.75),
  ],
  [special('space', '', 'T', 7)],
];

export const HOME_ROW = ['q', 's', 'd', 'f', 'j', 'k', 'l', 'm'];

/** Rustpositie van elke vinger op de thuisrij */
export const FINGER_HOME: Record<Finger, string> = {
  L5: 'q', L4: 's', L3: 'd', L2: 'f', T: 'space', R2: 'j', R3: 'k', R4: 'l', R5: 'm',
};

export const FINGER_NAMES: Record<Finger, string> = {
  L5: 'linkerpink',
  L4: 'linkerringvinger',
  L3: 'linkermiddelvinger',
  L2: 'linkerwijsvinger',
  T: 'duim',
  R2: 'rechterwijsvinger',
  R3: 'rechtermiddelvinger',
  R4: 'rechterringvinger',
  R5: 'rechterpink',
};

export const FINGER_ORDER: Finger[] = ['L5', 'L4', 'L3', 'L2', 'T', 'R2', 'R3', 'R4', 'R5'];

/** Kleur per vinger: toets, oplichtende toets, bolletje en vinger op de tekening */
export const FINGER_COLORS: Record<Finger, { key: string; active: string; dot: string; stroke: string }> = {
  L5: { key: 'bg-rose-100 dark:bg-rose-950/50', active: 'bg-rose-500 text-white', dot: 'bg-rose-400', stroke: 'stroke-rose-500' },
  L4: { key: 'bg-amber-100 dark:bg-amber-950/50', active: 'bg-amber-500 text-white', dot: 'bg-amber-400', stroke: 'stroke-amber-500' },
  L3: { key: 'bg-emerald-100 dark:bg-emerald-950/50', active: 'bg-emerald-500 text-white', dot: 'bg-emerald-400', stroke: 'stroke-emerald-500' },
  L2: { key: 'bg-sky-100 dark:bg-sky-950/50', active: 'bg-sky-500 text-white', dot: 'bg-sky-400', stroke: 'stroke-sky-500' },
  T: { key: 'bg-stone-100 dark:bg-stone-800', active: 'bg-stone-500 text-white', dot: 'bg-stone-400', stroke: 'stroke-stone-500' },
  R2: { key: 'bg-violet-100 dark:bg-violet-950/50', active: 'bg-violet-500 text-white', dot: 'bg-violet-400', stroke: 'stroke-violet-500' },
  R3: { key: 'bg-emerald-100 dark:bg-emerald-950/50', active: 'bg-emerald-500 text-white', dot: 'bg-emerald-400', stroke: 'stroke-emerald-500' },
  R4: { key: 'bg-amber-100 dark:bg-amber-950/50', active: 'bg-amber-500 text-white', dot: 'bg-amber-400', stroke: 'stroke-amber-500' },
  R5: { key: 'bg-rose-100 dark:bg-rose-950/50', active: 'bg-rose-500 text-white', dot: 'bg-rose-400', stroke: 'stroke-rose-500' },
};

export interface KeyStroke {
  key: KeyDef;
  /** Shift-toets die erbij hoort (aan de andere kant van de hand die de toets aanslaat) */
  shiftKey: KeyDef | null;
}

const ALL_KEYS = KEYBOARD_ROWS.flat();
const SPACE_KEY = ALL_KEYS.find(key => key.id === 'space')!;
const SHIFT_LEFT = ALL_KEYS.find(key => key.id === 'shiftLeft')!;
const SHIFT_RIGHT = ALL_KEYS.find(key => key.id === 'shiftRight')!;

/** Welke toets(en) heb je nodig voor dit teken? */
export function strokeFor(char: string): KeyStroke | null {
  if (char === ' ') return { key: SPACE_KEY, shiftKey: null };
  for (const key of ALL_KEYS) {
    if (key.base === char) return { key, shiftKey: null };
    if (key.shift === char) {
      const leftHand = key.finger.startsWith('L');
      return { key, shiftKey: leftHand ? SHIFT_RIGHT : SHIFT_LEFT };
    }
  }
  return null;
}

/** Leesbare naam van een toets in uitleg ("spatie", "f", ...) */
export function keyName(char: string): string {
  if (char === ' ') return 'spatie';
  return char;
}

// Herkennen van een verkeerd ingesteld toetsenbord.
// event.code is de fysieke plaats (genoemd naar een Amerikaans QWERTY-toetsenbord),
// event.key het teken dat de ingestelde indeling geeft. Op AZERTY geeft KeyQ een "a";
// geeft die toets een "q", dan staat het toestel waarschijnlijk op QWERTY.
const QWERTY_GIVES_INSTEAD: Record<string, { azerty: string; qwerty: string }> = {
  KeyQ: { azerty: 'a', qwerty: 'q' },
  KeyW: { azerty: 'z', qwerty: 'w' },
  KeyA: { azerty: 'q', qwerty: 'a' },
  KeyZ: { azerty: 'w', qwerty: 'z' },
  Semicolon: { azerty: 'm', qwerty: ';' },
  KeyM: { azerty: ',', qwerty: 'm' },
};

/** Gaf deze toetsaanslag het QWERTY-teken in plaats van het AZERTY-teken? */
export function looksLikeQwerty(code: string, key: string): boolean {
  const entry = QWERTY_GIVES_INSTEAD[code];
  return entry !== undefined && key.toLowerCase() === entry.qwerty;
}
