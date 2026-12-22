import { ACCENT_WORDS, MIXED_SENTENCES, PLURALS, QUESTIONS, SENTENCES, WORDS } from './words';
import { getStory } from './stories';
import type { RoundLength } from './types';

export type LessonKind = 'letters' | 'capitals' | 'punctuation' | 'sentences' | 'review' | 'focus' | 'story' | 'questions' | 'accents' | 'numbers' | 'race';

export interface Lesson {
  /** Vast nummer, ook de sleutel van de opgeslagen voortgang. Herhalingen hebben 101 tot 106. */
  id: number;
  title: string;
  /** Nieuwe toetsen in deze les */
  newKeys: string[];
  kind: LessonKind;
  tip: string;
}

export const LESSONS: Lesson[] = [
  { id: 1, title: 'f en j', newKeys: ['f', 'j'], kind: 'letters', tip: 'Je wijsvingers rusten altijd op f en j. De spatie druk je met je duim.' },
  { id: 2, title: 'd en k', newKeys: ['d', 'k'], kind: 'letters', tip: 'Je middelvingers liggen naast je wijsvingers, op d en k.' },
  { id: 3, title: 'e en i', newKeys: ['e', 'i'], kind: 'letters', tip: 'Je middelvingers gaan een rij omhoog naar e en i. Nu kun je al echte woorden typen!' },
  { id: 101, title: 'Herhaling 1', newKeys: [], kind: 'review', tip: 'Alles wat je al kent door elkaar: f j d k e i. Toetsen die je vaak mist, komen extra terug.' },
  { id: 4, title: 's en l', newKeys: ['s', 'l'], kind: 'letters', tip: 'Je ringvingers rusten op s en l.' },
  { id: 5, title: 'r en u', newKeys: ['r', 'u'], kind: 'letters', tip: 'Je wijsvingers gaan schuin omhoog naar r en u.' },
  { id: 6, title: 'a en o', newKeys: ['a', 'o'], kind: 'letters', tip: 'De a typ je met je linkerpink, de o met je rechterringvinger.' },
  { id: 102, title: 'Herhaling 2', newKeys: [], kind: 'review', tip: 'Herhaal alle letters tot nu toe. Rustig typen, eerst juist en dan pas snel.' },
  { id: 7, title: 't en n', newKeys: ['t', 'n'], kind: 'letters', tip: 'De t ligt boven de g, de n onder de h. Allebei voor je wijsvingers.' },
  { id: 8, title: 'g en h', newKeys: ['g', 'h'], kind: 'letters', tip: 'Schuif je wijsvinger even opzij naar g of h, en daarna meteen terug naar f of j.' },
  { id: 9, title: 'm en p', newKeys: ['m', 'p'], kind: 'letters', tip: 'Je rechterpink rust op de m en gaat omhoog naar de p.' },
  { id: 103, title: 'Herhaling 3', newKeys: [], kind: 'review', tip: 'Een mix van alle letters tot de p. Toetsen die je vaak mist, komen extra terug.' },
  { id: 10, title: 'z en v', newKeys: ['z', 'v'], kind: 'letters', tip: 'De z is voor je linkerringvinger, de v voor je linkerwijsvinger.' },
  { id: 11, title: 'b en c', newKeys: ['b', 'c'], kind: 'letters', tip: 'De b typ je met je linkerwijsvinger, de c met je linkermiddelvinger.' },
  { id: 12, title: 'w en q', newKeys: ['w', 'q'], kind: 'letters', tip: 'Allebei voor je linkerpink: de q op de thuisrij, de w eronder.' },
  { id: 13, title: 'x en y', newKeys: ['x', 'y'], kind: 'letters', tip: 'Nu ken je alle letters! De x is voor je linkerringvinger, de y voor je rechterwijsvinger.' },
  { id: 104, title: 'Herhaling 4', newKeys: [], kind: 'review', tip: 'Alle letters van het alfabet door elkaar. Kijk niet naar je handen!' },
  { id: 14, title: 'Hoofdletters', newKeys: ['Shift'], kind: 'capitals', tip: 'Houd Shift ingedrukt met de pink van de andere hand. Letter links? Dan rechter-Shift.' },
  { id: 15, title: 'Komma en punt', newKeys: [',', '.'], kind: 'punctuation', tip: 'De komma typ je met je rechterwijsvinger. Voor de punt houd je Shift in en druk je ; met je middelvinger.' },
  { id: 16, title: 'Zinnen typen', newKeys: [], kind: 'sentences', tip: 'Typ echte zinnen. Kijk niet naar je handen, je vingers weten de weg!' },
  { id: 105, title: 'Grote herhaling', newKeys: [], kind: 'review', tip: 'Alles samen: letters, hoofdletters, komma en punt.' },
  // Extra stuk van het pad (v1.2.8), voor wie alle letters kent. De bovenste rij volgt een Belgisch Apple-toetsenbord.
  { id: 17, title: '? en !', newKeys: ['?', '!'], kind: 'questions', tip: 'Voor ? houd je Shift in en druk je de komma. De ! staat op de bovenste rij, voor je rechtermiddelvinger.' },
  { id: 18, title: 'é en è', newKeys: ['é', 'è'], kind: 'accents', tip: 'De é is voor je linkerringvinger, de è voor je rechterwijsvinger. Allebei helemaal bovenaan.' },
  { id: 19, title: 'Cijfers 1 tot 5', newKeys: ['1', '2', '3', '4', '5'], kind: 'numbers', tip: 'Voor een cijfer houd je Shift in met je rechterpink en druk je de toets op de bovenste rij.' },
  { id: 20, title: 'Cijfers 6 tot 0', newKeys: ['6', '7', '8', '9', '0'], kind: 'numbers', tip: 'Deze cijfers typ je met je rechterhand. Je linkerpink houdt Shift in.' },
  { id: 106, title: 'Meesterproef', newKeys: [], kind: 'review', tip: 'Alles wat je kent: letters, leestekens, accenten en cijfers. Jij kunt dit!' },
];

/** Extra oefening op maat. Staat los van de leerlijn: geen sterren voor de tijger, niets om vrij te spelen. */
export const FOCUS_LESSON: Lesson = {
  id: 200,
  title: 'Mijn moeilijke toetsen',
  newKeys: [],
  kind: 'focus',
  tip: 'Deze ronde is speciaal voor jou, met de toetsen die nog wat lastig zijn. Neem rustig je tijd.',
};

/** Spel op snelheid, ook buiten de leerlijn. Het nummer is de sleutel van het record. */
export const RACE_LESSON: Lesson = {
  id: 401,
  title: 'Race',
  newKeys: [],
  kind: 'race',
  tip: 'De grijze tijger loopt zo snel als jouw record. Een fout kost tijd, dus typ juist!',
};

export const ROUND_LENGTHS: Record<RoundLength, { label: string; chars: number }> = {
  kort: { label: 'Kort', chars: 40 },
  normaal: { label: 'Normaal', chars: 80 },
  lang: { label: 'Lang', chars: 150 },
};

/** Een verhaaltje oefent als een gewone ronde, maar staat net als de oefening op maat los van de leerlijn */
function storyLesson(id: number): Lesson | undefined {
  const story = getStory(id);
  return story && { id, title: story.title, newKeys: [], kind: 'story', tip: story.joke ? 'Typ het mopje, en vertel het daarna aan iemand.' : 'Typ het hele verhaaltje. Lees goed mee!' };
}

export const getLesson = (id: number): Lesson =>
  id === FOCUS_LESSON.id ? FOCUS_LESSON : id === RACE_LESSON.id ? RACE_LESSON : LESSONS.find(lesson => lesson.id === id) ?? storyLesson(id) ?? LESSONS[0];

/** Verhaaltjes gebruiken alle letters, hoofdletters, komma en punt: ze gaan open samen met deze les */
export const STORIES_OPEN_WITH_LESSON = 16;
/** In mopjes staan vraagtekens en uitroeptekens: eerst les 17 halen */
export const JOKES_OPEN_WITH_LESSON = 18;

/** Plaats in de leerlijn (de nummers zelf liggen vast en zijn niet doorlopend) */
export const lessonIndex = (id: number) => LESSONS.findIndex(lesson => lesson.id === id);

/** De les die na deze komt, of null aan het einde (en bij oefeningen buiten de leerlijn) */
export const nextLessonId = (id: number): number | null => (lessonIndex(id) < 0 ? null : LESSONS[lessonIndex(id) + 1]?.id ?? null);

/** De les ervoor, of null voor de eerste */
export const previousLessonId = (id: number): number | null => (lessonIndex(id) > 0 ? LESSONS[lessonIndex(id) - 1].id : null);

export const isReview = (id: number) => getLesson(id).kind === 'review';

/** "Les 7", "Herhaling 2", "Extra oefenen", "Spel", "Verhaaltje" of "Mopje" */
export const lessonLabel = (id: number) =>
  id === FOCUS_LESSON.id ? 'Extra oefenen' : id === RACE_LESSON.id ? 'Spel' : getStory(id) ? (getStory(id)!.joke ? 'Mopje' : 'Verhaaltje') : isReview(id) ? getLesson(id).title : `Les ${id}`;

/** Alle letters die je kent na deze les */
export function lettersUpTo(lessonId: number): string[] {
  return LESSONS.slice(0, lessonIndex(lessonId) + 1)
    .filter(lesson => lesson.kind === 'letters')
    .flatMap(lesson => lesson.newKeys);
}

/** De twee herhalingen met zinnen in de plaats van losse woorden */
const BIG_REVIEW_ID = 105;
const MASTER_REVIEW_ID = 106;

const pick = <T>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

/** Letterreeksjes zoals "fjf jjd" voor lessen waarin nog weinig woorden mogelijk zijn */
function drillChunk(known: string[], focus: string[]): string {
  const length = 2 + Math.floor(Math.random() * 3);
  let chunk = '';
  for (let i = 0; i < length; i++) {
    chunk += Math.random() < 0.6 && focus.length > 0 ? pick(focus) : pick(known);
  }
  return chunk;
}

function wordsFor(known: string[]): string[] {
  const allowed = new Set(known);
  return WORDS.filter(word => [...word].every(char => allowed.has(char)));
}

function pickNext(pool: string[], previous: string | undefined): string {
  if (pool.length === 1) return pool[0];
  let word = pick(pool);
  for (let tries = 0; word === previous && tries < 5; tries++) word = pick(pool);
  return word;
}

/** Eerste letter als hoofdletter; "ij" wordt in het Nederlands samen "IJ" (IJs, IJzer) */
export const capitalize = (word: string) =>
  word.startsWith('ij') ? 'IJ' + word.slice(2) : word.charAt(0).toUpperCase() + word.slice(1);

/** Korte zinnetjes met hoofdletter, soms een komma en een punt */
function sentence(pickWord: (previous: string | undefined) => string): string {
  const count = 3 + Math.floor(Math.random() * 3);
  const words: string[] = [];
  for (let i = 0; i < count; i++) words.push(pickWord(words[i - 1]));
  words[0] = capitalize(words[0]);
  if (count > 3 && Math.random() < 0.6) {
    const commaAt = 1 + Math.floor(Math.random() * (count - 2));
    words[commaAt] += ',';
  }
  words[count - 1] += '.';
  return words.join(' ');
}

/**
 * Oefentekst op maat: elk stukje bevat om de beurt een van de moeilijke toetsen (`focus`).
 * `known`: de letters die het kind al leerde, andere komen niet voor.
 */
export function generateFocusText(targetChars: number, focus: string[], known: string[]): string {
  const words = wordsFor(known);
  const parts: string[] = [];
  while (parts.join(' ').length < targetChars) {
    const key = focus[parts.length % focus.length];
    const withKey = words.filter(word => word.includes(key));
    if (withKey.length >= 3 && Math.random() < 0.75) {
      parts.push(pickNext(withKey, parts[parts.length - 1]));
    } else {
      const chunk = drillChunk(known, [key]);
      parts.push(chunk.includes(key) ? chunk : key + chunk);
    }
  }
  return parts.join(' ');
}

/** Een getal met dit cijfer erin. Nooit een 0 vooraan, en nooit "1 tijgers". */
function numberWith(digit: string, known: string[]): string {
  if (digit === '0') return pick(known.filter(d => d !== '0')) + '0';
  if (digit === '1' || Math.random() < 0.4) return digit + pick(known);
  return digit;
}

/** Losse woorden om te racen, of null als er met deze letters nog te weinig woorden zijn */
export function raceText(known: string[], targetChars = 60): string | null {
  const words = wordsFor(known).filter(word => word.length > 1);
  if (words.length < 20) return null;
  const parts: string[] = [];
  while (parts.join(' ').length < targetChars) parts.push(pickNext(words, parts[parts.length - 1]));
  return parts.join(' ');
}

/**
 * Maak een nieuwe oefentekst voor deze les van ongeveer `targetChars` tekens.
 * `weakKeys`: toetsen die dit kind vaak mist; herhalingen laten die extra terugkomen.
 */
export function generateText(lessonId: number, targetChars: number, weakKeys: string[] = []): string {
  const lesson = getLesson(lessonId);
  const known = lettersUpTo(lessonId);
  const allWords = wordsFor(known);
  const parts: string[] = [];
  const length = () => parts.join(' ').length;

  /** Zinnen uit een lijst, geen twee keer dezelfde */
  const fromPool = (sentences: string[]) => {
    const pool = [...sentences];
    while (length() < targetChars && pool.length > 0) {
      parts.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    }
    return parts.join(' ');
  };

  if (lessonId === MASTER_REVIEW_ID) return fromPool(MIXED_SENTENCES);

  if (lesson.kind === 'review') {
    const weak = [...new Set(weakKeys.map(key => key.toLowerCase()))].filter(key => known.includes(key));
    const weakWords = allWords.filter(word => weak.some(char => word.includes(char)));
    const pickWord = (previous: string | undefined) =>
      pickNext(weakWords.length >= 3 && Math.random() < 0.5 ? weakWords : allWords, previous);

    if (lessonId === BIG_REVIEW_ID) {
      // Grote herhaling: ook hoofdletters, komma en punt
      while (length() < targetChars) parts.push(sentence(pickWord));
      return parts.join(' ');
    }
    while (length() < targetChars) {
      parts.push(weak.length > 0 && Math.random() < 0.12 ? drillChunk(known, weak) : pickWord(parts[parts.length - 1]));
    }
    return parts.join(' ');
  }

  if (lesson.kind === 'sentences') return fromPool(SENTENCES);
  if (lesson.kind === 'questions') return fromPool(QUESTIONS);

  if (lesson.kind === 'accents') {
    // Om de beurt é en è, want woorden met è zijn zeldzamer
    while (length() < targetChars) {
      const key = lesson.newKeys[parts.length % 2];
      const withKey = ACCENT_WORDS.filter(word => word.includes(key));
      parts.push(pickNext(withKey, parts[parts.length - 2]));
    }
    return parts.join(' ');
  }

  if (lesson.kind === 'numbers') {
    const digits = LESSONS.slice(0, lessonIndex(lessonId) + 1).filter(l => l.kind === 'numbers').flatMap(l => l.newKeys);
    const offset = Math.floor(Math.random() * lesson.newKeys.length);
    while (length() < targetChars) {
      parts.push(`${numberWith(lesson.newKeys[(parts.length + offset) % lesson.newKeys.length], digits)} ${pick(PLURALS)}`);
    }
    return parts.join(' ');
  }

  if (lesson.kind === 'punctuation') {
    while (length() < targetChars) parts.push(sentence(previous => pickNext(allWords, previous)));
    return parts.join(' ');
  }

  if (lesson.kind === 'capitals') {
    while (length() < targetChars) {
      const word = pickNext(allWords, parts[parts.length - 1]?.toLowerCase());
      parts.push(Math.random() < 0.5 ? capitalize(word) : word);
    }
    return parts.join(' ');
  }

  // Letterlessen: echte woorden zodra er genoeg zijn, anders letterreeksjes
  const focus = lesson.newKeys;
  const focusWords = allWords.filter(word => focus.some(char => word.includes(char)));
  const useWords = allWords.length >= 8;

  while (length() < targetChars) {
    if (!useWords || Math.random() < 0.15) {
      parts.push(drillChunk(known, focus));
    } else {
      const pool = focusWords.length >= 3 && Math.random() < 0.65 ? focusWords : allWords;
      parts.push(pickNext(pool, parts[parts.length - 1]));
    }
  }
  return parts.join(' ');
}
