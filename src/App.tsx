// TypTijger: profielkiezer ("Wie typt er?") en per speler de lessen, het oefenen en de resultaten.

import { useCallback, useEffect, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { LogIn, Plus, RefreshCw, UserRound } from 'lucide-react';
import { addProfile, firstNameFrom, loadProfiles, newAppName, removeProfile, saveProfiles, type StoredProfile } from './profiles';
import { closeSession, currentUser, deleteProgress, openSession, saveProgress, signInChild, subscribeProgress } from './firebase';
import { isFirebaseConfigured, USE_EMULATORS } from './firebase-config';
import { JungleBackdrop } from './components/JungleBackdrop';
import { PlayerAvatar, StripedCircle } from './components/StripedCircle';
import { Game } from './screens/Game';
import { Home, type HomePlayer, type HomeTab } from './screens/Home';
import { Practice } from './screens/Practice';
import { RaceResults } from './screens/RaceResults';
import { Results } from './screens/Results';
import { FOCUS_LESSON, generateFocusText, generateText, lessonIndex, nextLessonId, RACE_LESSON, raceText, ROUND_LENGTHS } from './lessons';
import { applyGame, applyRace, applyRound, emptyProgress, gameBest, isUnlocked, lessonProgress, practicedLetters, raceBest, raceOpponent, roundsToPass, shownStage, typicalWpm, weakKeys } from './progress';
import { getStory } from './stories';
import type { Progress, RaceResult, RoundResult, RoundStats } from './types';

const APP_VERSION = __APP_VERSION__;
const LOGO_URL = `${import.meta.env.BASE_URL}favicon.svg`;
const VERSION_CHECK_INTERVAL = 5 * 60 * 1000;

type SessionStatus = 'checking' | 'ok' | 'needsLogin';
type Active = { kind: 'child'; profile: StoredProfile } | { kind: 'guest' } | null;

/** Foutmelding van een mislukte login, met de code erbij zodat we Family Link-problemen kunnen herkennen */
function loginErrorMessage(error: unknown): string | null {
  const code = (error as { code?: string })?.code ?? 'onbekend';
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return null;
  if (code === 'auth/popup-blocked') return 'De browser blokkeerde het loginvenster. Sta pop-ups toe voor deze site en probeer opnieuw.';
  if (code === 'auth/network-request-failed') return 'Geen internet. Inloggen lukt alleen met verbinding.';
  return `Inloggen lukte niet (${code}). Mag dit account inloggen bij apps van derden in Family Link?`;
}

function useAutoTheme() {
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const theme = media.matches ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', theme);
      document.documentElement.style.colorScheme = theme;
    };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, []);
}

/** Regelmatig nagaan of er een nieuwere versie online staat */
function useUpdateAvailable(): boolean {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    if (import.meta.env.DEV) return;
    const check = async () => {
      try {
        const res = await fetch(`${import.meta.env.BASE_URL}version.json?t=${Date.now()}`, { cache: 'no-store' });
        const data = await res.json();
        if (data.version && data.version !== APP_VERSION) setAvailable(true);
      } catch {
        // Offline: later opnieuw
      }
    };
    check();
    const interval = setInterval(check, VERSION_CHECK_INTERVAL);
    const onVisible = () => document.visibilityState === 'visible' && check();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);
  return available;
}

export default function App() {
  useAutoTheme();
  const updateAvailable = useUpdateAvailable();
  const [profiles, setProfiles] = useState<StoredProfile[]>(() => loadProfiles(localStorage));
  const [statuses, setStatuses] = useState<Record<string, SessionStatus>>({});
  const [active, setActive] = useState<Active>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [practicing, setPracticing] = useState(false);

  useEffect(() => saveProfiles(localStorage, profiles), [profiles]);

  // Bij het opstarten nagaan welke kinderen nog ingelogd zijn op dit toestel
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    for (const profile of loadProfiles(localStorage)) {
      setStatuses(prev => ({ ...prev, [profile.appName]: 'checking' }));
      currentUser(openSession(profile.appName)).then(user => {
        setStatuses(prev => ({ ...prev, [profile.appName]: user?.uid === profile.uid ? 'ok' : 'needsLogin' }));
      });
    }
  }, []);

  const setStatus = (appName: string, status: SessionStatus) => setStatuses(prev => ({ ...prev, [appName]: status }));

  const chooseProfile = (profile: StoredProfile) => {
    setMessage(null);
    const status = statuses[profile.appName];
    if (status === 'ok') {
      setActive({ kind: 'child', profile });
      return;
    }
    if (status !== 'needsLogin') return;
    // Sessie verlopen: opnieuw inloggen, maar enkel met hetzelfde account
    const session = openSession(profile.appName);
    signInChild(session)
      .then(async user => {
        if (user.uid !== profile.uid) {
          await session.auth.signOut();
          setMessage(`Dat is een ander account dan dat van ${profile.firstName}. Kies het account van ${profile.firstName}.`);
          return;
        }
        setStatus(profile.appName, 'ok');
        setActive({ kind: 'child', profile });
      })
      .catch(error => setMessage(loginErrorMessage(error)));
  };

  const addChild = () => {
    setMessage(null);
    const appName = newAppName();
    // Meteen de popup openen (geen await ervoor), anders blokkeert de browser hem
    signInChild(openSession(appName))
      .then(user => {
        const profile = { appName, uid: user.uid, firstName: firstNameFrom(user.displayName) };
        const result = addProfile(profiles, profile);
        if (result.duplicate) {
          closeSession(appName, { signOutUser: true });
          setMessage(`${profile.firstName} staat al op dit toestel.`);
          return;
        }
        setProfiles(result.profiles);
        setStatus(appName, 'ok');
        setActive({ kind: 'child', profile });
      })
      .catch(error => {
        closeSession(appName, { signOutUser: true });
        setMessage(loginErrorMessage(error));
      });
  };

  const removeFromDevice = (profile: StoredProfile) => {
    if (!window.confirm(`${profile.firstName} van dit toestel verwijderen? De sterren blijven bewaard in zijn account.`)) return;
    closeSession(profile.appName, { signOutUser: true });
    setProfiles(prev => removeProfile(prev, profile.appName));
    setActive(null);
  };

  const resetProgress = (profile: StoredProfile) => {
    const answer = window.prompt(`Alle sterren en records van ${profile.firstName} wissen? Typ WISSEN om te bevestigen.`);
    if (answer?.trim().toUpperCase() !== 'WISSEN') return;
    deleteProgress(openSession(profile.appName), profile.uid).catch(err => setMessage(`Wissen lukte niet: ${err.message}`));
  };

  const switchPlayer = () => {
    setActive(null);
    setPracticing(false);
  };

  return (
    <MotionConfig reducedMotion="user">
    {/* Tijdens het typen geen versiering */}
    {!practicing && <JungleBackdrop />}
    <div className={`max-w-4xl mx-auto px-4 min-h-dvh flex flex-col font-sans ${practicing ? 'py-4' : active ? 'py-5' : 'py-8'}`}>
      {active === null && (
        <header className="text-center mb-8">
          <img src={LOGO_URL} alt="" className="w-20 h-20 mx-auto mb-3 drop-shadow-lg" />
          <h1 className="font-display text-4xl font-extrabold tracking-tight">
            Typ<span className="text-orange-500 dark:text-orange-400">Tijger</span>
          </h1>
          <p className="text-stone-500 dark:text-stone-400 mt-1">Leer blind typen met al je vingers</p>
          {USE_EMULATORS && (
            <p className="mt-2 inline-block text-xs font-bold uppercase tracking-wider bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 px-2 py-1 rounded-full">
              Testmodus: lokale emulator
            </p>
          )}
        </header>
      )}

      <main className="flex-1">
        {updateAvailable && !practicing && (
          <button
            onClick={() => window.location.reload()}
            className="mb-6 w-full flex items-center justify-center gap-2 rounded-2xl bg-orange-100 text-orange-800 dark:bg-orange-950/40 dark:text-orange-200 px-4 py-3 text-sm font-semibold"
          >
            <RefreshCw className="w-4 h-4" /> Er is een nieuwe versie van TypTijger. Tik hier om ze te laden.
          </button>
        )}

        {message && (
          <div role="alert" className="mb-6 rounded-2xl bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 px-4 py-3 text-sm font-medium">
            {message}
          </div>
        )}

        {active?.kind === 'child' && (
          <ChildPlayer
            key={active.profile.appName}
            profile={active.profile}
            onPracticing={setPracticing}
            onSwitch={switchPlayer}
            onRemove={() => removeFromDevice(active.profile)}
            onReset={() => resetProgress(active.profile)}
          />
        )}
        {active?.kind === 'guest' && <GuestPlayer onPracticing={setPracticing} onSwitch={switchPlayer} />}

        {active === null && (
          <section className="glass rounded-3xl p-6 max-w-2xl mx-auto">
            <h2 className="font-display text-2xl font-bold text-center mb-6">Wie typt er?</h2>
            {!isFirebaseConfigured && (
              <p className="mb-6 text-sm text-center text-stone-500 dark:text-stone-400">
                Firebase is nog niet ingesteld, dus inloggen kan nog niet. Als gast kun je wel al spelen.
              </p>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {profiles.map(profile => {
                const status = statuses[profile.appName] ?? 'checking';
                return (
                  <motion.button
                    key={profile.appName}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => chooseProfile(profile)}
                    disabled={status === 'checking'}
                    className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-orange-50 hover:bg-orange-100 dark:bg-orange-950/30 dark:hover:bg-orange-950/50 transition-colors disabled:opacity-60"
                  >
                    <PlayerAvatar uid={profile.uid} firstName={profile.firstName} />
                    <span className="font-display text-lg font-bold">{profile.firstName}</span>
                    {status === 'needsLogin' && (
                      <span className="flex items-center gap-1 text-xs font-semibold text-orange-700 dark:text-orange-300">
                        <LogIn className="w-3 h-3" /> opnieuw inloggen
                      </span>
                    )}
                  </motion.button>
                );
              })}

              {isFirebaseConfigured && (
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={addChild}
                  className={GREY_TILE}
                >
                  <StripedCircle color="bg-stone-400 dark:bg-stone-600">
                    <Plus className="w-8 h-8 text-white" strokeWidth={3} />
                  </StripedCircle>
                  <span className="font-display text-lg font-bold text-stone-600 dark:text-stone-300">Inloggen</span>
                </motion.button>
              )}

              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setMessage(null);
                  setActive({ kind: 'guest' });
                }}
                className={GREY_TILE}
              >
                <StripedCircle color="bg-stone-400 dark:bg-stone-600">
                  <UserRound className="w-8 h-8 text-white" strokeWidth={2.5} />
                </StripedCircle>
                <span className="font-display text-lg font-bold text-stone-600 dark:text-stone-300">Gast</span>
              </motion.button>
            </div>
          </section>
        )}
      </main>

      {!practicing && (
        <footer className="mt-8 text-center text-stone-400 text-xs">
          <p className="opacity-50">v{APP_VERSION}</p>
        </footer>
      )}
    </div>
    </MotionConfig>
  );
}

// Zelfde vorm als de spelerstegels, maar in grijs (Inloggen en Gast)
const GREY_TILE =
  'flex flex-col items-center gap-2 p-4 rounded-2xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800/60 dark:hover:bg-stone-800 transition-colors';

interface PlayerCallbacks {
  onPracticing: (practicing: boolean) => void;
  onSwitch: () => void;
}

function ChildPlayer({ profile, onRemove, onReset, ...callbacks }: PlayerCallbacks & { profile: StoredProfile; onRemove: () => void; onReset: () => void }) {
  const [progress, setProgress] = useState<Progress | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(
    () =>
      subscribeProgress(
        openSession(profile.appName),
        profile.uid,
        (next, isPending) => {
          setProgress(next);
          setPending(isPending);
        },
        err => setError(err.message),
      ),
    [profile.appName, profile.uid],
  );

  const save = useCallback(
    (next: Progress) => {
      setProgress(next);
      saveProgress(openSession(profile.appName), profile.uid, next).catch(err => setError(err.message));
    },
    [profile.appName, profile.uid],
  );

  if (error) return <p className="text-center text-red-600 dark:text-red-400">Er ging iets mis bij het laden: {error}</p>;
  if (!progress) return <p className="text-center text-stone-400">Laden…</p>;

  return (
    <PlayerScreens
      player={{ kind: 'child', name: profile.firstName, uid: profile.uid }}
      progress={progress}
      pending={pending}
      save={save}
      onRemove={onRemove}
      onReset={onReset}
      {...callbacks}
    />
  );
}

/** Een gast oefent zonder opslag: alles verdwijnt bij het afsluiten */
function GuestPlayer(callbacks: PlayerCallbacks) {
  const [progress, setProgress] = useState<Progress>(emptyProgress);
  return <PlayerScreens player={{ kind: 'guest', name: 'gast' }} progress={progress} pending={false} save={setProgress} {...callbacks} />;
}

type Screen =
  | { name: 'home' }
  | { name: 'game' }
  | { name: 'practice'; lessonId: number; text: string; firstRound: boolean; round: number; focusKeys: string[] }
  | { name: 'raceResults'; result: RaceResult }
  | { name: 'results'; result: RoundResult; canContinue: boolean; focusKeys: string[] };

function PlayerScreens({
  player,
  progress,
  pending,
  save,
  onPracticing,
  onSwitch,
  onRemove,
  onReset,
}: PlayerCallbacks & {
  player: HomePlayer;
  progress: Progress;
  pending: boolean;
  save: (progress: Progress) => void;
  onRemove?: () => void;
  onReset?: () => void;
}) {
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  // Hier bewaard, zodat je na een ronde op dezelfde plaats terugkomt
  const [tab, setTab] = useState<HomeTab>('leren');
  const isGuest = player.kind === 'guest';

  useEffect(() => onPracticing(screen.name === 'practice' || screen.name === 'game'), [screen.name, onPracticing]);

  const startLesson = (lessonId: number) => {
    setScreen({
      name: 'practice',
      lessonId,
      text: generateText(lessonId, ROUND_LENGTHS[progress.settings.roundLength].chars, weakKeys(progress)),
      firstRound: lessonProgress(progress, lessonId).rounds === 0,
      round: Date.now(),
      focusKeys: [],
    });
  };

  /** Extra ronde met de moeilijke toetsen. Zijn er geen meer, dan nog eens met die van daarnet. */
  const startFocus = (previousKeys: string[] = []) => {
    const known = practicedLetters(progress);
    const weak = weakKeys(progress).filter(key => known.includes(key));
    const focusKeys = weak.length > 0 ? weak : previousKeys;
    if (focusKeys.length === 0) return;
    setScreen({
      name: 'practice',
      lessonId: FOCUS_LESSON.id,
      text: generateFocusText(ROUND_LENGTHS[progress.settings.roundLength].chars, focusKeys, known),
      firstRound: false,
      round: Date.now(),
      focusKeys,
    });
  };

  /** Een verhaaltje typ je altijd helemaal, wat de rondelengte ook is */
  const startStory = (storyId: number) => {
    const story = getStory(storyId);
    if (!story) return;
    setScreen({ name: 'practice', lessonId: story.id, text: story.text, firstRound: false, round: Date.now(), focusKeys: [] });
  };

  // Een gast die nog niets oefende, speelt met alle letters
  const practiced = practicedLetters(progress);
  const gameLetters = practiced.length > 0 || !isGuest ? practiced : [...'abcdefghijklmnopqrstuvwxyz'];

  const startRace = () => {
    const text = raceText(gameLetters);
    if (text) setScreen({ name: 'practice', lessonId: RACE_LESSON.id, text, firstRound: false, round: Date.now(), focusKeys: [] });
  };
  const focusKeys = screen.name === 'practice' ? screen.focusKeys : [];

  const finish = useCallback(
    (stats: RoundStats) => {
      if (stats.lessonId === RACE_LESSON.id) {
        const { progress: next, result } = applyRace(progress, stats);
        save(next);
        setScreen({ name: 'raceResults', result });
        return;
      }
      const { progress: next, result } = applyRound(progress, stats, Date.now());
      save(next);
      const following = nextLessonId(stats.lessonId);
      setScreen({ name: 'results', result, canContinue: following !== null && (isGuest || isUnlocked(next, following)), focusKeys });
    },
    [progress, save, isGuest, focusKeys],
  );

  const quit = useCallback(() => setScreen({ name: 'home' }), []);

  if (screen.name === 'game') {
    return (
      <Game
        known={gameLetters}
        weak={weakKeys(progress)}
        wpm={typicalWpm(progress)}
        best={gameBest(progress)}
        stage={shownStage(progress)}
        outfit={progress.outfit}
        sound={progress.settings.sound}
        onScore={caught => save(applyGame(progress, caught))}
        onQuit={quit}
      />
    );
  }

  if (screen.name === 'practice') {
    return (
      <Practice
        key={screen.round}
        lessonId={screen.lessonId}
        text={screen.text}
        firstRound={screen.firstRound}
        sound={progress.settings.sound}
        stage={shownStage(progress)}
        outfit={progress.outfit}
        ghostWpm={screen.lessonId === RACE_LESSON.id ? raceOpponent(progress) : undefined}
        onFinish={finish}
        onQuit={quit}
      />
    );
  }

  if (screen.name === 'raceResults') {
    return <RaceResults result={screen.result} best={raceBest(progress)} stage={shownStage(progress)} outfit={progress.outfit} sound={progress.settings.sound} onRetry={startRace} onHome={quit} />;
  }

  if (screen.name === 'results') {
    const lessonId = screen.result.stats.lessonId;
    return (
      <Results
        result={screen.result}
        showTiger={!isGuest}
        outfit={progress.outfit}
        sound={progress.settings.sound}
        canContinue={screen.canContinue}
        roundsToGo={isGuest || lessonIndex(lessonId) < 0 ? 0 : roundsToPass(progress, lessonId)}
        onRetry={() => {
          if (lessonId === FOCUS_LESSON.id) startFocus(screen.focusKeys);
          else if (getStory(lessonId)) startStory(lessonId);
          else startLesson(lessonId);
        }}
        onNext={() => {
          const following = nextLessonId(lessonId);
          if (following !== null) startLesson(following);
        }}
        onHome={quit}
      />
    );
  }

  return (
    <Home
      player={player}
      progress={progress}
      pending={pending}
      tab={tab}
      onTab={setTab}
      onStart={startLesson}
      onStartFocus={() => startFocus()}
      onStartStory={startStory}
      onStartRace={raceText(gameLetters) ? startRace : null}
      onStartGame={() => setScreen({ name: 'game' })}
      onSettings={settings => save({ ...progress, settings })}
      onOutfit={outfit => save({ ...progress, outfit })}
      onSwitch={onSwitch}
      onRemove={onRemove}
      onReset={onReset}
    />
  );
}
