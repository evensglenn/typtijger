import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { ArrowLeftRight, BookOpen, CloudOff, CloudRain, Flag, Gamepad2, Laugh, Lock, Map as MapIcon, Play, RotateCcw, Target, Trash2, UserRound, Volume2, VolumeX } from 'lucide-react';
import { DayGoal } from '../components/DayGoal';
import { Growth } from '../components/Growth';
import { LessonPath } from '../components/LessonPath';
import { ParentGate } from '../components/ParentGate';
import { OutfitCard, StickerCard, WeekCard } from '../components/Rewards';
import { PlayerAvatar, StripedCircle } from '../components/StripedCircle';
import { Tiger } from '../components/Tiger';
import { JOKES_OPEN_WITH_LESSON, LESSONS, lessonLabel, nextLessonId, ROUND_LENGTHS, STORIES_OPEN_WITH_LESSON } from '../lessons';
import { roundsOn } from '../motivation';
import {
  gameBest, isUnlocked, lessonProgress, practicedLetters, raceBest, recommendedLesson, roundsToPass, shownStage, TIGER_STAGES, totalStars, weakKeys,
} from '../progress';
import { JOKES, STORIES, type Story } from '../stories';
import type { Progress, RoundLength } from '../types';

export interface HomePlayer {
  kind: 'child' | 'guest';
  name: string;
  uid?: string;
}

export type HomeTab = 'leren' | 'spelen' | 'ik';

const TABS: { id: HomeTab; label: string; icon: typeof MapIcon }[] = [
  { id: 'leren', label: 'Leren', icon: MapIcon },
  { id: 'spelen', label: 'Spelen', icon: Gamepad2 },
  { id: 'ik', label: 'Ik', icon: UserRound },
];

const CARD = 'rounded-3xl bg-white/85 dark:bg-stone-900/80 shadow-sm';

export function Home({
  player,
  progress,
  pending,
  tab,
  onTab,
  onStart,
  onStartFocus,
  onStartStory,
  onStartGame,
  onStartRace,
  onSettings,
  onOutfit,
  onSwitch,
  onRemove,
  onReset,
}: {
  player: HomePlayer;
  progress: Progress;
  /** Wijzigingen nog niet online opgeslagen */
  pending: boolean;
  tab: HomeTab;
  onTab: (tab: HomeTab) => void;
  onStart: (lessonId: number) => void;
  onStartFocus: () => void;
  onStartStory: (storyId: number) => void;
  onStartGame: () => void;
  /** null: nog te weinig letters voor een race */
  onStartRace: (() => void) | null;
  onSettings: (settings: Progress['settings']) => void;
  onOutfit: (outfit: string) => void;
  onSwitch: () => void;
  onRemove?: () => void;
  onReset?: () => void;
}) {
  const isGuest = player.kind === 'guest';

  return (
    <div className="space-y-5">
      <header className="flex items-center gap-3">
        {player.uid ? (
          <PlayerAvatar uid={player.uid} firstName={player.name} size="w-11 h-11" />
        ) : (
          <StripedCircle color="bg-stone-400 dark:bg-stone-600" size="w-11 h-11">
            <UserRound className="w-6 h-6 text-white" />
          </StripedCircle>
        )}
        <h1 className="flex-1 min-w-0 truncate font-display text-2xl font-bold">Hallo {player.name}!</h1>
        {!isGuest && (
          <span className="font-display text-lg font-bold whitespace-nowrap" aria-label={`${totalStars(progress)} sterren`}>
            {totalStars(progress)} ⭐
          </span>
        )}
        <button
          onClick={onSwitch}
          aria-label="Wissel van speler"
          className={`${CARD} inline-flex items-center gap-2 px-4 min-h-11 font-semibold text-sm hover:bg-white dark:hover:bg-stone-800`}
        >
          <ArrowLeftRight className="w-4 h-4" /> <span className="hidden sm:inline">Wissel</span>
        </button>
      </header>

      <nav className={`${CARD} grid grid-cols-3 gap-1 p-1.5`} aria-label="Onderdelen">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onTab(id)}
            aria-current={tab === id ? 'page' : undefined}
            className={`inline-flex items-center justify-center gap-2 min-h-11 rounded-2xl font-display text-lg font-bold transition-colors ${
              tab === id ? 'bg-emerald-700 text-white' : 'text-stone-600 hover:bg-emerald-900/5 dark:text-stone-300 dark:hover:bg-white/5'
            }`}
          >
            <Icon className="w-5 h-5" /> {label}
          </button>
        ))}
      </nav>

      {pending && (
        <p className="flex items-center justify-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400">
          <CloudOff className="w-3.5 h-3.5" /> Nog niet online opgeslagen, dat gebeurt zodra er internet is
        </p>
      )}

      {tab === 'leren' && <LearnTab isGuest={isGuest} progress={progress} onStart={onStart} onStartFocus={onStartFocus} />}
      {tab === 'spelen' && <PlayTab isGuest={isGuest} progress={progress} onStartGame={onStartGame} onStartRace={onStartRace} onStartStory={onStartStory} />}
      {tab === 'ik' && <MeTab isGuest={isGuest} progress={progress} onSettings={onSettings} onOutfit={onOutfit} onRemove={onRemove} onReset={onReset} />}
    </div>
  );
}

function LearnTab({ isGuest, progress, onStart, onStartFocus }: {
  isGuest: boolean;
  progress: Progress;
  onStart: (lessonId: number) => void;
  onStartFocus: () => void;
}) {
  const recommended = isGuest ? LESSONS[0].id : recommendedLesson(progress);
  const lesson = LESSONS.find(l => l.id === recommended)!;
  const following = nextLessonId(recommended);
  const toGo = roundsToPass(progress, recommended);
  const known = practicedLetters(progress);
  const hardKeys = weakKeys(progress).filter(key => known.includes(key));

  return (
    <>
      <section className={`${CARD} p-5 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left`}>
        <div className="flex-1">
          <h2 className="font-display text-2xl font-bold">{lesson.kind === 'review' ? lesson.title : `${lessonLabel(lesson.id)}: ${lesson.title}`}</h2>
          <p className="text-stone-600 dark:text-stone-300">
            {isGuest
              ? 'Als gast kies je vrij een les. Er wordt niets bewaard.'
              : toGo === 0
                ? 'Je hebt het hele pad afgelegd! Oefen gerust verder.'
                : `Nog ${toGo} goede ${toGo === 1 ? 'ronde' : 'rondes'}${following !== null ? ` tot ${lessonLabel(following).toLowerCase()}` : ' en je bent er'}`}
          </p>
          {!isGuest && <DayGoal rounds={roundsOn(progress, new Date())} className="mt-2" />}
        </div>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => onStart(recommended)}
          className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-display text-xl font-bold"
        >
          <Play className="w-6 h-6 fill-current" /> Start
        </motion.button>
      </section>

      {hardKeys.length > 0 && (
        <motion.button whileTap={{ scale: 0.98 }} onClick={onStartFocus} className={`${CARD} w-full flex flex-wrap items-center gap-x-4 gap-y-2 text-left px-5 py-3 hover:bg-white dark:hover:bg-stone-800`}>
          <Target className="w-6 h-6 shrink-0 text-orange-600 dark:text-orange-400" />
          <span className="flex-1 min-w-40 font-display text-lg font-bold">Mijn moeilijke toetsen</span>
          <span className="flex gap-2">
            {hardKeys.map(key => (
              <kbd key={key} className="w-9 h-9 flex items-center justify-center rounded-lg border-b-4 border-stone-300 bg-stone-50 font-mono text-lg font-bold dark:border-stone-950 dark:bg-stone-700">
                {key.toUpperCase()}
              </kbd>
            ))}
          </span>
        </motion.button>
      )}

      <LessonPath
        progress={progress}
        currentId={recommended}
        stage={isGuest ? null : shownStage(progress)}
        unlocked={id => isGuest || isUnlocked(progress, id)}
        onStart={onStart}
      />
    </>
  );
}

function PlayTab({ isGuest, progress, onStartGame, onStartRace, onStartStory }: {
  isGuest: boolean;
  progress: Progress;
  onStartGame: () => void;
  onStartRace: (() => void) | null;
  onStartStory: (storyId: number) => void;
}) {
  const best = gameBest(progress);
  const fastest = raceBest(progress);
  const jokesOpen = isGuest || isUnlocked(progress, JOKES_OPEN_WITH_LESSON);
  const storiesOpen = isGuest || isUnlocked(progress, STORIES_OPEN_WITH_LESSON);

  return (
    <>
      {/* Het spel gebruikt enkel geoefende letters, dus eerst minstens één ronde typen */}
      {isGuest || practicedLetters(progress).length > 0 ? (
        <motion.button whileTap={{ scale: 0.98 }} onClick={onStartGame} className="w-full flex items-center gap-5 text-left rounded-3xl p-6 bg-sky-200 hover:bg-sky-300 dark:bg-sky-950 dark:hover:bg-sky-900 shadow-sm transition-colors">
          <CloudRain className="w-14 h-14 shrink-0 text-sky-700 dark:text-sky-300" />
          <span className="flex-1">
            <span className="block font-display text-2xl font-bold">Woordenregen</span>
            <span className="block text-stone-700 dark:text-stone-300">Vang de woorden voor ze vallen</span>
          </span>
          {best > 0 && <span className="font-display font-bold">record {best}</span>}
        </motion.button>
      ) : (
        <Closed>Woordenregen gaat open na je eerste ronde</Closed>
      )}

      {onStartRace ? (
        <motion.button whileTap={{ scale: 0.98 }} onClick={onStartRace} className="w-full flex items-center gap-5 text-left rounded-3xl p-6 bg-amber-200 hover:bg-amber-300 dark:bg-amber-950 dark:hover:bg-amber-900 shadow-sm transition-colors">
          <Flag className="w-14 h-14 shrink-0 text-amber-800 dark:text-amber-300" />
          <span className="flex-1">
            <span className="block font-display text-2xl font-bold">Race</span>
            <span className="block text-stone-700 dark:text-stone-300">Win van je eigen record</span>
          </span>
          {fastest > 0 && <span className="font-display font-bold">record {Math.round(fastest)}</span>}
        </motion.button>
      ) : (
        <Closed>De race gaat open als je wat meer letters kent</Closed>
      )}

      <section>
        <h2 className="font-display text-xl font-bold mb-3">Verhaaltjes</h2>
        {storiesOpen ? (
          <StoryGrid stories={STORIES} icon={BookOpen} onStart={onStartStory} />
        ) : (
          <Closed>De verhaaltjes gaan open bij {lessonLabel(STORIES_OPEN_WITH_LESSON).toLowerCase()}</Closed>
        )}
      </section>

      <section>
        <h2 className="font-display text-xl font-bold mb-3">Mopjes</h2>
        {jokesOpen ? (
          <StoryGrid stories={JOKES} icon={Laugh} onStart={onStartStory} />
        ) : (
          <Closed>De mopjes gaan open bij {lessonLabel(JOKES_OPEN_WITH_LESSON).toLowerCase()}</Closed>
        )}
      </section>
    </>
  );
}

function StoryGrid({ stories, icon: Icon, onStart }: { stories: Story[]; icon: typeof BookOpen; onStart: (storyId: number) => void }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {stories.map(story => (
        <motion.button
          key={story.id}
          whileTap={{ scale: 0.96 }}
          onClick={() => onStart(story.id)}
          className={`${CARD} flex items-center gap-3 text-left p-4 hover:bg-white dark:hover:bg-stone-800 font-display font-bold leading-tight`}
        >
          <Icon className="w-5 h-5 shrink-0 text-emerald-700 dark:text-emerald-400" /> {story.title}
        </motion.button>
      ))}
    </div>
  );
}

function Closed({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-3 rounded-3xl p-5 bg-emerald-900/5 dark:bg-white/5 text-stone-600 dark:text-stone-300 font-semibold">
      <Lock className="w-5 h-5 shrink-0" /> <span>{children}</span>
    </p>
  );
}

function MeTab({ isGuest, progress, onSettings, onOutfit, onRemove, onReset }: {
  isGuest: boolean;
  progress: Progress;
  onSettings: (settings: Progress['settings']) => void;
  onOutfit: (outfit: string) => void;
  onRemove?: () => void;
  onReset?: () => void;
}) {
  const stars = totalStars(progress);
  const stage = shownStage(progress);
  const nextStage = TIGER_STAGES[stage + 1];
  const from = TIGER_STAGES[stage].minStars;
  const records = LESSONS.map(lesson => ({ lesson, best: lessonProgress(progress, lesson.id).bestWpm })).filter(({ best }) => best > 0);

  return (
    <>
      {!isGuest && (
        <section className={`${CARD} p-6 flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left`}>
          <Tiger stage={stage} outfit={progress.outfit} className="w-36 h-36 shrink-0" />
          <div className="flex-1 w-full space-y-2">
            <h2 className="font-display text-2xl font-bold">{TIGER_STAGES[stage].name}</h2>
            {nextStage && (
              <>
                <div className="h-3 rounded-full bg-emerald-900/10 dark:bg-white/10 overflow-hidden">
                  <div className="h-full bg-amber-400" style={{ width: `${Math.min(100, Math.max(0, ((stars - from) / (nextStage.minStars - from)) * 100))}%` }} />
                </div>
                <p className="text-sm text-stone-600 dark:text-stone-300">
                  Nog {Math.max(1, nextStage.minStars - stars)} ⭐ tot {nextStage.name.toLowerCase()}
                </p>
              </>
            )}
          </div>
        </section>
      )}

      {!isGuest && (
        <>
          <WeekCard progress={progress} />
          <StickerCard progress={progress} />
          <OutfitCard progress={progress} stage={stage} onOutfit={onOutfit} />
        </>
      )}

      <Growth rounds={progress.recentRounds} />

      {records.length > 0 && (
        <details className={`${CARD} p-5`}>
          <summary className="cursor-pointer font-semibold">Mijn records per les</summary>
          <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-sm">
            {records.map(({ lesson, best }) => (
              <li key={lesson.id} className="flex justify-between gap-2">
                <span>{lesson.kind === 'review' ? lesson.title : `${lessonLabel(lesson.id)}: ${lesson.title}`}</span>
                <span className="tabular-nums whitespace-nowrap">{Math.round(best)} per minuut</span>
              </li>
            ))}
          </ul>
        </details>
      )}

      <section className={`${CARD} p-5 space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-semibold">Lengte van een ronde</span>
          <div className="inline-flex p-1 rounded-xl bg-emerald-900/5 dark:bg-white/5">
            {(Object.keys(ROUND_LENGTHS) as RoundLength[]).map(length => {
              const selected = progress.settings.roundLength === length;
              return (
                <button
                  key={length}
                  onClick={() => onSettings({ ...progress.settings, roundLength: length })}
                  aria-pressed={selected}
                  className={`px-4 min-h-10 rounded-lg text-sm font-semibold transition-colors ${selected ? 'bg-emerald-700 text-white' : 'text-stone-600 dark:text-stone-300'}`}
                >
                  {ROUND_LENGTHS[length].label}
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="font-semibold">Geluid</span>
          <button
            onClick={() => onSettings({ ...progress.settings, sound: !progress.settings.sound })}
            className="inline-flex items-center gap-2 px-4 min-h-11 rounded-xl bg-emerald-900/5 dark:bg-white/5 text-sm font-semibold"
            aria-pressed={progress.settings.sound}
          >
            {progress.settings.sound ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            {progress.settings.sound ? 'Aan' : 'Uit'}
          </button>
        </div>
      </section>

      {(onReset || onRemove) && (
        <div className="flex flex-wrap justify-center gap-3">
          <ParentGate>
            {onReset && (
              <button onClick={onReset} className="inline-flex items-center gap-2 px-4 min-h-11 rounded-xl text-stone-600 hover:bg-emerald-900/5 dark:text-stone-300 dark:hover:bg-white/5 font-semibold text-sm">
                <RotateCcw className="w-4 h-4" /> Voortgang wissen
              </button>
            )}
            {onRemove && (
              <button onClick={onRemove} className="inline-flex items-center gap-2 px-4 min-h-11 rounded-xl text-red-700 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-950/40 font-semibold text-sm">
                <Trash2 className="w-4 h-4" /> Verwijder van dit toestel
              </button>
            )}
          </ParentGate>
        </div>
      )}
    </>
  );
}
