import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Heart, List, RotateCcw, Trophy, X } from 'lucide-react';
import { Keyboard } from '../components/Keyboard';
import { Tiger } from '../components/Tiger';
import { currentWord, isGameOver, LANES, START_HEARTS, startGame, tick, typeLetter, wordPicker, type GameState } from '../game';
import { strokeFor } from '../keyboard';
import { sounds } from '../sound';

/** Na zoveel milliseconden zonder juiste toets licht de volgende toets op */
const HINT_DELAY_MS = 3000;
/** Langste stap per beeld: na een onderbreking springen de woorden niet ineens naar beneden */
const MAX_STEP_MS = 100;

const laneCenter = (lane: number) => `${((lane + 0.5) / LANES) * 100}%`;

type Phase = 'ready' | 'playing' | 'over';

export function Game({
  known,
  weak,
  wpm,
  best,
  stage,
  outfit,
  sound,
  onScore,
  onQuit,
}: {
  known: string[];
  weak: string[];
  /** Snelheid van het kind, bepaalt hoe snel de woorden vallen */
  wpm: number;
  best: number;
  stage: number;
  outfit: string;
  sound: boolean;
  onScore: (caught: number) => void;
  onQuit: () => void;
}) {
  const [phase, setPhase] = useState<Phase>('ready');
  const [game, setGame] = useState<GameState>(startGame);
  /** Elk spel een vers speelveld: de woordnummers beginnen telkens opnieuw */
  const [round, setRound] = useState(0);
  const [flashId, setFlashId] = useState<string | null>(null);
  const [hint, setHint] = useState(false);
  const [tigerLane, setTigerLane] = useState(1);
  const [isRecord, setIsRecord] = useState(false);
  const gameRef = useRef(game);
  const lastGoodRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  // De beeldlus mag niet herstarten als deze waarden wijzigen (zoals het record na het bewaren)
  const latest = useRef({ known, weak, wpm, best, sound, onScore });
  latest.current = { known, weak, wpm, best, sound, onScore };

  const update = (next: GameState) => {
    gameRef.current = next;
    setGame(next);
  };

  useEffect(() => containerRef.current?.focus(), []);

  const begin = useCallback(() => {
    update(startGame());
    setRound(n => n + 1);
    setIsRecord(false);
    setHint(false);
    lastGoodRef.current = performance.now();
    setPhase('playing');
    containerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    const speed = latest.current.wpm;
    const nextWord = wordPicker(latest.current.known, latest.current.weak, speed);
    let previous = performance.now();
    let frame = requestAnimationFrame(function loop(now) {
      const before = gameRef.current;
      const next = tick(before, Math.min(MAX_STEP_MS, Math.max(0, now - previous)), speed, nextWord);
      previous = now;
      update(next);
      setHint(now - lastGoodRef.current > HINT_DELAY_MS);
      if (next.hearts < before.hearts && latest.current.sound) sounds.wrong();
      if (isGameOver(next)) {
        const { best: previousBest, sound: withSound, onScore: report } = latest.current;
        // Een eerste spelletje is geen "record": er was nog niets om te verbeteren
        const record = previousBest > 0 && next.caught > previousBest;
        setIsRecord(record);
        if (withSound) (record ? sounds.party : sounds.done)();
        setPhase('over');
        report(next.caught);
        return;
      }
      frame = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  useEffect(() => {
    if (!flashId) return;
    const timer = setTimeout(() => setFlashId(null), 250);
    return () => clearTimeout(timer);
  }, [flashId]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      if (event.key === 'Escape') {
        onQuit();
        return;
      }
      if (phase === 'ready' && event.key === ' ') {
        event.preventDefault();
        begin();
        return;
      }
      if (phase === 'over') {
        // Staat de focus op een knop, dan drukt Enter die knop zelf al in
        if (event.key === 'Enter' && !(event.target instanceof HTMLButtonElement)) begin();
        return;
      }
      if (phase !== 'playing' || event.key.length !== 1) return;
      event.preventDefault();
      // Zonder hoofdletters in het spel maakt Caps Lock niet uit
      const key = event.key.toLowerCase();
      if (key === ' ') return;
      const before = gameRef.current;
      const { state, outcome } = typeLetter(before, key);
      if (outcome === 'wrong') {
        setFlashId(strokeFor(key)?.key.id ?? null);
        return;
      }
      lastGoodRef.current = performance.now();
      setHint(false);
      if (outcome === 'caught') {
        const word = before.words.find(w => !state.words.some(other => other.id === w.id));
        if (word) setTigerLane(word.lane);
        if (latest.current.sound) sounds.caught();
      }
      update(state);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, begin, onQuit]);

  const current = currentWord(game);
  const stroke = current ? strokeFor(current.text[current.typed]) : null;

  return (
    <div ref={containerRef} tabIndex={-1} className="outline-none space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold">Woordenregen</h2>
          <p className="text-sm text-stone-500 dark:text-stone-400">
            <b className="tabular-nums">{game.caught}</b> gevangen{best > 0 && <> · record {best}</>}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex gap-1" role="img" aria-label={`Nog ${game.hearts} van ${START_HEARTS} hartjes`}>
            {Array.from({ length: START_HEARTS }, (_, i) => (
              <Heart key={i} className={`w-7 h-7 ${i < game.hearts ? 'fill-red-500 text-red-500' : 'text-stone-300 dark:text-stone-600'}`} />
            ))}
          </span>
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

      <div className="relative h-[45dvh] min-h-72 max-h-[28rem] overflow-hidden rounded-3xl bg-sky-100 dark:bg-sky-950/40">
        <div className="absolute inset-x-0 bottom-0 h-8 bg-emerald-300 dark:bg-emerald-900" />
        <motion.div
          className="absolute bottom-1 w-20 -ml-10"
          initial={false}
          animate={{ left: laneCenter(tigerLane) }}
          transition={{ duration: 0.25 }}
        >
          <motion.div key={game.caught} animate={game.caught > 0 ? { y: [0, -36, 0] } : undefined} transition={{ duration: 0.4 }}>
            <Tiger stage={stage} outfit={outfit} className="w-20 h-20" />
          </motion.div>
        </motion.div>

        {/* De woorden vallen tot aan de grond (h-8) */}
        <div className="absolute inset-x-0 top-0 bottom-8">
          <AnimatePresence key={round}>
            {game.words.map(word => {
              const isTarget = word.id === game.targetId;
              return (
                <motion.div
                  key={word.id}
                  className={`absolute px-2 py-1 rounded-xl font-mono text-lg sm:text-2xl font-bold whitespace-nowrap shadow-sm ${
                    isTarget ? 'z-10 bg-white ring-4 ring-orange-400 dark:bg-stone-900' : 'bg-white/90 dark:bg-stone-800'
                  }`}
                  style={{ left: laneCenter(word.lane), top: `${word.y * 100}%`, x: '-50%', y: '-100%' }}
                  exit={{ opacity: 0, scale: 1.3 }}
                  transition={{ duration: 0.2 }}
                >
                  <span className="text-stone-300 dark:text-stone-600">{word.text.slice(0, word.typed)}</span>
                  <span className={isTarget ? 'text-orange-600 dark:text-orange-400 underline underline-offset-4' : ''}>{word.text[word.typed]}</span>
                  {word.text.slice(word.typed + 1)}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {phase !== 'playing' && (
          <div className="absolute inset-0 z-20 bg-white/90 dark:bg-stone-900/90 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6 gap-3">
            {phase === 'ready' ? (
              <>
                <p className="font-display text-xl font-bold">Vang de woorden!</p>
                <p className="text-stone-600 dark:text-stone-300 max-w-md">Typ elk woord voor het de grond raakt.</p>
                <p className="mt-2 px-4 py-2 rounded-xl bg-orange-500 text-white font-bold animate-pulse">Druk op de spatiebalk om te beginnen</p>
              </>
            ) : (
              <>
                <p className="font-display text-2xl font-extrabold">
                  Je ving {game.caught} {game.caught === 1 ? 'woord' : 'woorden'}!
                </p>
                {isRecord && (
                  <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200 font-bold">
                    <Trophy className="w-5 h-5" /> Nieuw record!
                  </p>
                )}
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button onClick={begin} className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-bold">
                    <RotateCcw className="w-5 h-5" /> Nog eens <span className="text-xs opacity-70">(Enter)</span>
                  </button>
                  <button onClick={onQuit} className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 font-bold">
                    <List className="w-5 h-5" /> Alle lessen
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <Keyboard highlightIds={stroke ? [stroke.key.id] : []} flashId={flashId} showHighlight={phase === 'playing' && hint} />
    </div>
  );
}
