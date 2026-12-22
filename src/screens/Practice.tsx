import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, Keyboard as KeyboardIcon, X } from 'lucide-react';
import { Hands } from '../components/Hands';
import { Keyboard } from '../components/Keyboard';
import { Tiger } from '../components/Tiger';
import { FINGER_NAMES, FINGER_ORDER, HOME_ROW, KEYBOARD_ROWS, keyName, looksLikeQwerty, strokeFor } from '../keyboard';
import { getLesson, lessonLabel } from '../lessons';
import { sounds } from '../sound';
import { isDone, liveAccuracy, roundStats, startTyping, typeKey, type TypingState } from '../typing';
import type { RoundStats } from '../types';

/** Na zoveel seconden aarzelen verschijnt de hint alsnog */
const HINT_DELAY_MS = 3000;
/** Na zoveel QWERTY-aanslagen pauzeren we met een waarschuwing */
const QWERTY_LIMIT = 3;
/** Bij elk zoveelste juiste teken na elkaar springt de tijger even op */
const STREAK_STEP = 10;
/** Tot deze lengte passen extra grote letters op het scherm */
const BIG_TEXT_CHARS = 100;

export function Practice({
  lessonId,
  text,
  firstRound,
  sound,
  stage,
  outfit,
  ghostWpm,
  onFinish,
  onQuit,
}: {
  lessonId: number;
  text: string;
  /** Eerste ronde van deze les: de toetsen lichten altijd op */
  firstRound: boolean;
  sound: boolean;
  /** Fase van de tijger die meeloopt */
  stage: number;
  outfit: string;
  /** Race: snelheid van de grijze tijger, die start bij de eerste toets */
  ghostWpm?: number;
  onFinish: (stats: RoundStats) => void;
  onQuit: () => void;
}) {
  const lesson = getLesson(lessonId);
  const [typing, setTyping] = useState<TypingState>(() => startTyping(text));
  const [started, setStarted] = useState(false);
  /** Teken waarvoor de hint verschijnt: bij het volgende teken verdwijnt ze dus vanzelf */
  const [hintPos, setHintPos] = useState<number | null>(null);
  const [forceHelp, setForceHelp] = useState(false);
  const [flashId, setFlashId] = useState<string | null>(null);
  const [capsLock, setCapsLock] = useState(false);
  const [qwertyCount, setQwertyCount] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  // Altijd de laatste stand, ook als twee toetsen vlak na elkaar komen en het scherm nog niet bijgewerkt is
  const typingRef = useRef(typing);

  const expected = isDone(typing) ? null : typing.text[typing.pos];
  const stroke = expected !== null ? strokeFor(expected) : null;
  const showHighlight = firstRound || forceHelp || hintPos === typing.pos;
  const layoutWarning = qwertyCount >= QWERTY_LIMIT;

  // Focus op het oefenvak, zodat toetsen ook op een tablet met toetsenbord aankomen
  useEffect(() => containerRef.current?.focus({ preventScroll: true }), []);

  // Hint na een tijdje aarzelen op hetzelfde teken
  useEffect(() => {
    if (!started) return;
    const timer = setTimeout(() => setHintPos(typing.pos), HINT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [typing.pos, started]);

  useEffect(() => {
    if (!flashId) return;
    const timer = setTimeout(() => setFlashId(null), 250);
    return () => clearTimeout(timer);
  }, [flashId]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'Escape') {
      onQuit();
      return;
    }
    if (layoutWarning) return;
    if (!started) {
      if (event.key === ' ') {
        event.preventDefault();
        setStarted(true);
      }
      return;
    }
    const before = typingRef.current;
    if (isDone(before)) return;
    // Enkel tekens tellen: Shift, dode toetsen (^ ¨) en ingedrukt gehouden toetsen niet
    if (event.repeat || event.key.length !== 1) return;
    event.preventDefault();

    const caps = event.getModifierState?.('CapsLock') ?? false;
    setCapsLock(caps);
    if (caps && /[a-zA-Z]/.test(event.key)) return;

    if (event.key !== before.text[before.pos] && looksLikeQwerty(event.code, event.key)) {
      setQwertyCount(count => count + 1);
      return;
    }

    const { state, outcome } = typeKey(before, event.key, performance.now());
    typingRef.current = state;
    setTyping(state);
    if (outcome === 'wrong') {
      if (sound) sounds.wrong();
      setFlashId(strokeFor(event.key)?.key.id ?? null);
      // Tweede keer mis op dezelfde toets: meteen helpen in plaats van te laten zoeken
      if (before.errorPositions.includes(before.pos)) setHintPos(before.pos);
    } else if (outcome === 'done') {
      if (sound) sounds.done();
      onFinish(roundStats(state, lessonId));
    }
  };

  // Eén vaste luisteraar die telkens de nieuwste functie oproept
  const onKeyDownRef = useRef(onKeyDown);
  onKeyDownRef.current = onKeyDown;
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDownRef.current(event);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  // De tekst in woorden, zodat een woord nooit over twee regels breekt
  const words: { start: number; chars: string }[] = [];
  for (let start = 0; start < text.length; ) {
    const space = text.indexOf(' ', start);
    const end = space === -1 ? text.length : space + 1;
    words.push({ start, chars: text.slice(start, end) });
    start = end;
  }
  const errorSet = new Set(typing.errorPositions);

  const finger = stroke ? FINGER_NAMES[stroke.key.finger] : null;
  const shiftFinger = stroke?.shiftKey ? FINGER_NAMES[stroke.shiftKey.finger] : null;
  const topRow = KEYBOARD_ROWS[0].some(key => text.includes(key.base || '\0') || text.includes(key.shift ?? '\0'));
  const cheers = Math.floor(typing.streak / STREAK_STEP);
  const progressPercent = Math.round((typing.pos / text.length) * 100);

  return (
    <div ref={containerRef} tabIndex={-1} className="outline-none space-y-4">
      <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-5 gap-y-1">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-stone-400">{lessonLabel(lesson.id)}</p>
          <h2 className="font-display text-2xl font-bold">{lesson.title}</h2>
        </div>
        {/* De tijger loopt mee over de balk. Marge links en rechts, zodat hij er nooit afvalt. */}
        <div className="order-last sm:order-none w-full sm:w-auto sm:flex-1 h-10 px-5" aria-hidden="true">
          <div className="relative h-full">
            <div className="absolute inset-x-0 bottom-1 h-2.5 rounded-full bg-emerald-900/10 dark:bg-white/10 overflow-hidden">
              <motion.div className="h-full bg-amber-400" initial={false} animate={{ width: `${progressPercent}%` }} transition={{ duration: 0.2 }} />
            </div>
            {ghostWpm !== undefined && (
              <motion.div
                className="absolute bottom-0 -ml-5 grayscale opacity-50"
                initial={false}
                animate={{ left: typing.startedAt !== null ? '100%' : '0%' }}
                transition={{ duration: text.length / 5 / ghostWpm * 60, ease: 'linear' }}
              >
                <Tiger stage={stage} className="w-10 h-10" />
              </motion.div>
            )}
            <motion.div className="absolute bottom-0 -ml-5" initial={false} animate={{ left: `${progressPercent}%` }} transition={{ duration: 0.2 }}>
              <motion.div key={cheers} animate={cheers > 0 ? { y: [0, -10, 0] } : undefined} transition={{ duration: 0.35 }}>
                <Tiger stage={stage} outfit={outfit} className="w-10 h-10" />
              </motion.div>
            </motion.div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-xs text-stone-500 dark:text-stone-400">Op rij</p>
            <p className="font-display text-xl font-bold tabular-nums">{typing.streak}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-stone-500 dark:text-stone-400">Juist</p>
            <p className="font-display text-xl font-bold tabular-nums">{liveAccuracy(typing)}%</p>
          </div>
          {!firstRound && (
            <button
              onClick={() => {
                setForceHelp(help => !help);
                containerRef.current?.focus({ preventScroll: true });
              }}
              aria-pressed={forceHelp}
              className={`inline-flex items-center gap-2 px-3 min-h-10 rounded-xl text-sm font-semibold ${forceHelp ? 'bg-emerald-700 text-white' : 'bg-emerald-900/5 text-stone-600 dark:bg-white/5 dark:text-stone-300'}`}
            >
              <KeyboardIcon className="w-4 h-4" /> Hulp
            </button>
          )}
          <button
            onClick={onQuit}
            className="p-2 rounded-xl text-stone-400 hover:text-stone-600 hover:bg-stone-100 dark:hover:bg-stone-800"
            aria-label="Stoppen (Esc)"
            title="Stoppen (Esc)"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>

      {capsLock && (
        <div role="alert" className="flex items-center gap-2 rounded-2xl bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200 px-4 py-3 font-semibold">
          <AlertTriangle className="w-5 h-5 shrink-0" /> Caps Lock staat aan. Zet hem uit om verder te typen.
        </div>
      )}

      <div className="relative glass rounded-3xl px-5 py-5 sm:px-8 sm:py-6 min-h-48 flex items-center">
        <p className={`font-mono leading-relaxed flex flex-wrap ${text.length <= BIG_TEXT_CHARS ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'}`} aria-label={text}>
          {words.map(word => (
            <span key={word.start} className="whitespace-pre">
              {[...word.chars].map((char, i) => {
                const index = word.start + i;
                const isCurrent = index === typing.pos;
                const isTyped = index < typing.pos;
                const hadError = errorSet.has(index);
                return (
                  <span
                    key={index}
                    className={`
                      rounded-md
                      ${isCurrent ? 'bg-orange-200 text-stone-900 dark:bg-orange-500/40 dark:text-white border-b-4 border-orange-500' : ''}
                      ${isTyped && !hadError ? 'text-stone-300 dark:text-stone-600' : ''}
                      ${isTyped && hadError ? 'text-red-400 dark:text-red-400/70' : ''}
                      ${!isTyped && !isCurrent ? 'text-stone-700 dark:text-stone-200' : ''}
                    `}
                  >
                    {char === ' ' && isCurrent ? '␣' : char}
                  </span>
                );
              })}
            </span>
          ))}
        </p>

        {!started && (
          <div className="absolute inset-0 rounded-3xl bg-white/90 dark:bg-stone-900/90 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6 gap-3">
            <p className="font-display text-xl font-bold">Leg je vingers op de thuisrij</p>
            <p className="text-stone-600 dark:text-stone-300 max-w-md text-balance">
              Elke vinger heeft zijn eigen kleur. Voel de streepjes op <b>F</b> en <b>J</b>.
            </p>
            <p className="text-stone-500 dark:text-stone-400 text-sm max-w-md text-balance">{lesson.tip}</p>
            <p className="mt-2 px-4 py-2 rounded-xl bg-orange-500 text-white font-bold animate-pulse">Druk op de spatiebalk om te beginnen</p>
          </div>
        )}

        {layoutWarning && (
          <div role="alert" className="absolute inset-0 rounded-3xl bg-white/95 dark:bg-stone-900/95 flex flex-col items-center justify-center text-center p-6 gap-3">
            <AlertTriangle className="w-10 h-10 text-amber-500" />
            <p className="font-display text-xl font-bold">Je toetsenbord staat waarschijnlijk niet op Belgisch AZERTY</p>
            <p className="text-sm text-stone-600 dark:text-stone-300 max-w-md">
              Je drukt de juiste toetsen, maar het toestel maakt er andere letters van.
              Op een iPad: Instellingen → Algemeen → Toetsenbord → Hardwaretoetsenbord → kies <b>Belgisch</b>.
              Op een Mac: kies <b>Belgisch</b> in het invoermenu rechtsboven.
            </p>
            <button onClick={() => setQwertyCount(0)} className="mt-2 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold">
              Aangepast, verder typen
            </button>
          </div>
        )}
      </div>

      <Hands
        active={!started ? FINGER_ORDER : showHighlight && stroke ? [stroke.key.finger, ...(stroke.shiftKey ? [stroke.shiftKey.finger] : [])] : []}
      >
        {started && stroke && showHighlight && finger && (
          <>
            <b className="font-mono text-xl">{keyName(expected!)}</b>
            <span>
              {finger}
              {shiftFinger && <> en Shift met je {shiftFinger}</>}
            </span>
          </>
        )}
      </Hands>

      <Keyboard
        highlightIds={stroke ? [stroke.key.id, ...(stroke.shiftKey ? [stroke.shiftKey.id] : [])] : []}
        flashId={flashId}
        showHighlight={started && showHighlight}
        topRow={topRow}
        restIds={started ? [] : [...HOME_ROW, 'space']}
      />

    </div>
  );
}
