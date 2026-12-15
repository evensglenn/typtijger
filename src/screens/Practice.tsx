import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, Keyboard as KeyboardIcon, X } from 'lucide-react';
import { Keyboard } from '../components/Keyboard';
import { FINGER_COLORS, FINGER_NAMES, keyName, looksLikeQwerty, strokeFor } from '../keyboard';
import { getLesson, lessonLabel } from '../lessons';
import { sounds } from '../sound';
import { isDone, liveAccuracy, roundStats, startTyping, typeKey, type TypingState } from '../typing';
import type { RoundStats } from '../types';

/** Na zoveel seconden aarzelen verschijnt de hint alsnog */
const HINT_DELAY_MS = 3000;
/** Na zoveel QWERTY-aanslagen pauzeren we met een waarschuwing */
const QWERTY_LIMIT = 3;

export function Practice({
  lessonId,
  text,
  firstRound,
  sound,
  onFinish,
  onQuit,
}: {
  lessonId: number;
  text: string;
  /** Eerste ronde van deze les: de toetsen lichten altijd op */
  firstRound: boolean;
  sound: boolean;
  onFinish: (stats: RoundStats) => void;
  onQuit: () => void;
}) {
  const lesson = getLesson(lessonId);
  const [typing, setTyping] = useState<TypingState>(() => startTyping(text));
  const [started, setStarted] = useState(false);
  const [hintDue, setHintDue] = useState(false);
  const [forceHelp, setForceHelp] = useState(false);
  const [flashId, setFlashId] = useState<string | null>(null);
  const [capsLock, setCapsLock] = useState(false);
  const [qwertyCount, setQwertyCount] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const expected = isDone(typing) ? null : typing.text[typing.pos];
  const stroke = expected !== null ? strokeFor(expected) : null;
  const showHighlight = firstRound || forceHelp || hintDue;
  const layoutWarning = qwertyCount >= QWERTY_LIMIT;

  // Focus op het oefenvak, zodat toetsen ook op een tablet met toetsenbord aankomen
  useEffect(() => containerRef.current?.focus(), []);

  // Hint na een tijdje aarzelen op hetzelfde teken
  useEffect(() => {
    setHintDue(false);
    if (!started) return;
    const timer = setTimeout(() => setHintDue(true), HINT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [typing.pos, started]);

  useEffect(() => {
    if (!flashId) return;
    const timer = setTimeout(() => setFlashId(null), 250);
    return () => clearTimeout(timer);
  }, [flashId]);

  useEffect(() => {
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
      // Enkel tekens tellen: Shift, dode toetsen (^ ¨) en ingedrukt gehouden toetsen niet
      if (event.repeat || event.key.length !== 1) return;
      event.preventDefault();

      const caps = event.getModifierState?.('CapsLock') ?? false;
      setCapsLock(caps);
      if (caps && /[a-zA-Z]/.test(event.key)) return;

      if (expected !== null && event.key !== expected && looksLikeQwerty(event.code, event.key)) {
        setQwertyCount(count => count + 1);
        return;
      }

      const { state, outcome } = typeKey(typing, event.key, performance.now());
      setTyping(state);
      if (outcome === 'wrong') {
        if (sound) sounds.wrong();
        setFlashId(strokeFor(event.key)?.key.id ?? null);
      } else if (outcome === 'done') {
        if (sound) sounds.done();
        onFinish(roundStats(state, lessonId));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [typing, started, expected, layoutWarning, sound, lessonId, onFinish, onQuit]);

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
  const progressPercent = Math.round((typing.pos / text.length) * 100);

  return (
    <div ref={containerRef} tabIndex={-1} className="outline-none space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-stone-400">{lessonLabel(lesson.id)}</p>
          <h2 className="font-display text-2xl font-bold">{lesson.title}</h2>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-xs text-stone-400">Juist</p>
            <p className="font-display text-xl font-bold tabular-nums">{liveAccuracy(typing)}%</p>
          </div>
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

      <div className="h-2 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
        <motion.div className="h-full bg-orange-500" animate={{ width: `${progressPercent}%` }} transition={{ duration: 0.15 }} />
      </div>

      {capsLock && (
        <div role="alert" className="flex items-center gap-2 rounded-2xl bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200 px-4 py-3 font-semibold">
          <AlertTriangle className="w-5 h-5 shrink-0" /> Caps Lock staat aan. Zet hem uit om verder te typen.
        </div>
      )}

      <div className="relative glass rounded-3xl px-5 py-6 sm:px-8 sm:py-8 min-h-64 flex items-center">
        <p className="font-mono text-2xl sm:text-3xl leading-relaxed flex flex-wrap" aria-label={text}>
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
            <p className="text-stone-600 dark:text-stone-300 max-w-md">
              Links op <b>Q S D F</b>, rechts op <b>J K L M</b>. Voel de streepjes op F en J.
            </p>
            <p className="text-stone-500 dark:text-stone-400 text-sm max-w-md">{lesson.tip}</p>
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

      <div className="min-h-7 flex items-center justify-center gap-2 text-stone-600 dark:text-stone-300 font-semibold text-center">
        {started && stroke && showHighlight && finger && (
          <>
            <span className={`w-3 h-3 rounded-full ${FINGER_COLORS[stroke.key.finger].dot}`} />
            <span>
              {keyName(expected!)}: gebruik je {finger}
              {shiftFinger && <> en houd Shift in met je {shiftFinger}</>}
            </span>
          </>
        )}
      </div>

      <Keyboard
        highlightIds={stroke ? [stroke.key.id, ...(stroke.shiftKey ? [stroke.shiftKey.id] : [])] : []}
        flashId={flashId}
        showHighlight={started && showHighlight}
      />

      {!firstRound && (
        <div className="flex justify-center">
          <button
            onClick={() => {
              setForceHelp(help => !help);
              containerRef.current?.focus();
            }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-semibold text-stone-500 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-800"
          >
            <KeyboardIcon className="w-4 h-4" /> {forceHelp ? 'Hulp verbergen' : 'Toetsenbord tonen'}
          </button>
        </div>
      )}
    </div>
  );
}
