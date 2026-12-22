import { motion } from 'motion/react';
import { ArrowLeftRight, BookOpen, CloudOff, CloudRain, Lock, Play, Repeat, RotateCcw, Target, Trash2, Volume2, VolumeX } from 'lucide-react';
import { PlayerAvatar, StripedCircle } from '../components/StripedCircle';
import { Growth } from '../components/Growth';
import { Stars } from '../components/Stars';
import { Tiger } from '../components/Tiger';
import { LESSONS, lessonLabel, ROUND_LENGTHS, STORIES_OPEN_WITH_LESSON } from '../lessons';
import { gameBest, isUnlocked, lessonProgress, practicedLetters, recommendedLesson, shownStage, TIGER_STAGES, totalStars, weakKeys } from '../progress';
import { STORIES } from '../stories';
import type { Progress, RoundLength } from '../types';
import { UserRound } from 'lucide-react';

export interface HomePlayer {
  kind: 'child' | 'guest';
  name: string;
  uid?: string;
}

export function Home({
  player,
  progress,
  pending,
  onStart,
  onStartFocus,
  onStartStory,
  onStartGame,
  onSettings,
  onSwitch,
  onRemove,
  onReset,
}: {
  player: HomePlayer;
  progress: Progress;
  /** Wijzigingen nog niet online opgeslagen */
  pending: boolean;
  onStart: (lessonId: number) => void;
  onStartFocus: () => void;
  onStartStory: (storyId: number) => void;
  onStartGame: () => void;
  onSettings: (settings: Progress['settings']) => void;
  onSwitch: () => void;
  onRemove?: () => void;
  onReset?: () => void;
}) {
  const isGuest = player.kind === 'guest';
  const stars = totalStars(progress);
  const stage = shownStage(progress);
  const nextStage = TIGER_STAGES[stage + 1];
  const recommended = isGuest ? 1 : recommendedLesson(progress);
  const unlocked = (id: number) => isGuest || isUnlocked(progress, id);

  const known = practicedLetters(progress);
  const hardKeys = weakKeys(progress).filter(key => known.includes(key));

  return (
    <div className="space-y-6">
      <section className="glass rounded-3xl p-6 flex flex-col sm:flex-row items-center gap-6">
        {isGuest ? (
          <StripedCircle color="bg-stone-400 dark:bg-stone-600" size="w-24 h-24">
            <UserRound className="w-12 h-12 text-white" />
          </StripedCircle>
        ) : (
          <Tiger stage={stage} className="w-32 h-32 shrink-0" />
        )}
        <div className="flex-1 text-center sm:text-left space-y-2">
          <div className="flex items-center justify-center sm:justify-start gap-3">
            {!isGuest && player.uid && <PlayerAvatar uid={player.uid} firstName={player.name} size="w-10 h-10" />}
            <h2 className="font-display text-3xl font-bold">Hallo {player.name}!</h2>
          </div>
          {isGuest ? (
            <p className="text-stone-500 dark:text-stone-400">Als gast kies je vrij een les. Er wordt niets bewaard.</p>
          ) : (
            <>
              <p className="text-stone-600 dark:text-stone-300">
                Jouw tijger: <b>{TIGER_STAGES[stage].name}</b> · {stars} ⭐
              </p>
              {nextStage && (
                <div className="space-y-1">
                  <div className="h-2.5 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden max-w-sm mx-auto sm:mx-0">
                    <div
                      className="h-full bg-amber-400"
                      style={{ width: `${Math.min(100, Math.max(0, ((stars - TIGER_STAGES[stage].minStars) / (nextStage.minStars - TIGER_STAGES[stage].minStars)) * 100))}%` }}
                    />
                  </div>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    Nog {Math.max(1, nextStage.minStars - stars)} ⭐ tot {nextStage.name.toLowerCase()}
                  </p>
                </div>
              )}
            </>
          )}
          {pending && (
            <p className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
              <CloudOff className="w-3.5 h-3.5" /> Nog niet online opgeslagen, dat gebeurt zodra er internet is
            </p>
          )}
        </div>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => onStart(recommended)}
          className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-display text-lg font-bold shadow-lg shadow-orange-500/30"
        >
          <Play className="w-5 h-5 fill-current" /> {lessonLabel(recommended)}
        </motion.button>
      </section>

      {hardKeys.length > 0 && (
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={onStartFocus}
          className="w-full flex flex-wrap items-center gap-x-4 gap-y-3 text-left rounded-3xl p-5 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/30 dark:hover:bg-amber-950/50 shadow-sm transition-colors"
        >
          <Target className="w-8 h-8 shrink-0 text-orange-500" />
          <span className="flex-1 min-w-40">
            <span className="block font-display text-lg font-bold">Mijn moeilijke toetsen</span>
            <span className="block text-sm text-stone-600 dark:text-stone-300">Een extra ronde, speciaal voor jou</span>
          </span>
          <span className="flex gap-2">
            {hardKeys.map(key => (
              <kbd key={key} className="w-10 h-10 flex items-center justify-center rounded-lg border-b-4 border-stone-300 bg-white font-mono text-lg font-bold dark:border-stone-950 dark:bg-stone-700">
                {key.toUpperCase()}
              </kbd>
            ))}
          </span>
        </motion.button>
      )}

      {/* Het spel gebruikt enkel geoefende letters, dus eerst minstens één ronde typen */}
      {(isGuest || known.length > 0) && (
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={onStartGame}
          className="w-full flex items-center gap-4 text-left rounded-3xl p-5 bg-sky-100 hover:bg-sky-200 dark:bg-sky-950/40 dark:hover:bg-sky-950/70 shadow-sm transition-colors"
        >
          <CloudRain className="w-8 h-8 shrink-0 text-sky-600 dark:text-sky-400" />
          <span className="flex-1">
            <span className="block font-display text-lg font-bold">Woordenregen</span>
            <span className="block text-sm text-stone-600 dark:text-stone-300">Vang de woorden voor ze vallen</span>
          </span>
          {gameBest(progress) > 0 && <span className="text-sm font-semibold">record {gameBest(progress)}</span>}
        </motion.button>
      )}

      <section>
        <h3 className="text-sm font-bold uppercase tracking-wider text-stone-400 mb-3">Lessen</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {LESSONS.map(lesson => {
            const open = unlocked(lesson.id);
            const lp = lessonProgress(progress, lesson.id);
            const isRecommended = lesson.id === recommended;
            const review = lesson.kind === 'review';
            return (
              <motion.button
                key={lesson.id}
                whileTap={open ? { scale: 0.96 } : undefined}
                disabled={!open}
                onClick={() => onStart(lesson.id)}
                className={`
                  relative text-left rounded-2xl p-3 transition-colors
                  ${!open ? 'bg-stone-100 dark:bg-stone-900/40 opacity-60 cursor-not-allowed' : review ? 'bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/30 dark:hover:bg-amber-950/50 shadow-sm' : 'bg-white hover:bg-orange-50 dark:bg-stone-900 dark:hover:bg-stone-800 shadow-sm'}
                  ${isRecommended ? 'ring-2 ring-orange-500' : ''}
                `}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-400 inline-flex items-center gap-1">
                    {review ? <><Repeat className="w-3 h-3" /> Herhaling</> : lessonLabel(lesson.id)}
                  </span>
                  {open ? <Stars count={lp.stars} className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5 text-stone-400" />}
                </div>
                <p className="font-display font-bold mt-1 leading-tight">{lesson.title}</p>
                {lp.bestWpm > 0 && (
                  <p className="text-[11px] text-stone-400 mt-1">record {Math.round(lp.bestWpm)} wpm</p>
                )}
              </motion.button>
            );
          })}
        </div>
      </section>

      {unlocked(STORIES_OPEN_WITH_LESSON) && (
        <section>
          <h3 className="text-sm font-bold uppercase tracking-wider text-stone-400 mb-3">Verhaaltjes</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {STORIES.map(story => (
              <motion.button
                key={story.id}
                whileTap={{ scale: 0.96 }}
                onClick={() => onStartStory(story.id)}
                className="text-left rounded-2xl p-3 bg-white hover:bg-orange-50 dark:bg-stone-900 dark:hover:bg-stone-800 shadow-sm transition-colors"
              >
                <BookOpen className="w-4 h-4 text-orange-500" />
                <p className="font-display font-bold mt-1 leading-tight">{story.title}</p>
              </motion.button>
            ))}
          </div>
        </section>
      )}

      <Growth rounds={progress.recentRounds} />

      <section className="glass rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-semibold">Lengte van een ronde</span>
          <div className="inline-flex p-1 rounded-xl bg-stone-100 dark:bg-stone-800">
            {(Object.keys(ROUND_LENGTHS) as RoundLength[]).map(length => (
              <button
                key={length}
                onClick={() => onSettings({ ...progress.settings, roundLength: length })}
                className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                  progress.settings.roundLength === length
                    ? 'bg-white dark:bg-stone-600 text-orange-600 dark:text-orange-300 shadow-sm'
                    : 'text-stone-500 dark:text-stone-400'
                }`}
              >
                {ROUND_LENGTHS[length].label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="font-semibold">Geluid</span>
          <button
            onClick={() => onSettings({ ...progress.settings, sound: !progress.settings.sound })}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 text-sm font-semibold"
            aria-pressed={progress.settings.sound}
          >
            {progress.settings.sound ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            {progress.settings.sound ? 'Aan' : 'Uit'}
          </button>
        </div>
      </section>

      <div className="flex flex-wrap justify-center gap-3">
        <button onClick={onSwitch} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 font-semibold text-sm">
          <ArrowLeftRight className="w-4 h-4" /> Wissel van speler
        </button>
        {onReset && (
          <button onClick={onReset} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-stone-500 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-800 font-semibold text-sm">
            <RotateCcw className="w-4 h-4" /> Voortgang wissen
          </button>
        )}
        {onRemove && (
          <button onClick={onRemove} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 font-semibold text-sm">
            <Trash2 className="w-4 h-4" /> Verwijder van dit toestel
          </button>
        )}
      </div>
    </div>
  );
}
