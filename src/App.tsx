// Mijlpaal 1: Google-login per kind, profielkiezer en één gesynchroniseerde teller.
// Bedoeld om te testen of Family Link-accounts kunnen inloggen en of wisselen vlot gaat.
// De lessen, het toetsenbord en de tijger volgen in mijlpaal 2.

import { useEffect, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { CloudOff, Check, LogIn, Plus, Trash2, UserRound, ArrowLeftRight } from 'lucide-react';
import { addProfile, avatarColor, firstNameFrom, initialOf, loadProfiles, newAppName, removeProfile, saveProfiles, type StoredProfile } from './profiles';
import { closeSession, currentUser, incrementCounter, openSession, signInChild, subscribeCounter, type CounterState } from './firebase';
import { isFirebaseConfigured, USE_EMULATORS } from './firebase-config';

const APP_VERSION = __APP_VERSION__;
const LOGO_URL = `${import.meta.env.BASE_URL}favicon.svg`;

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

export default function App() {
  useAutoTheme();
  const [profiles, setProfiles] = useState<StoredProfile[]>(() => loadProfiles(localStorage));
  const [statuses, setStatuses] = useState<Record<string, SessionStatus>>({});
  const [active, setActive] = useState<Active>(null);
  const [message, setMessage] = useState<string | null>(null);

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

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 min-h-dvh flex flex-col font-sans">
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

      <main className="flex-1">
        {message && (
          <div role="alert" className="mb-6 rounded-2xl bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 px-4 py-3 text-sm font-medium">
            {message}
          </div>
        )}

        {active?.kind === 'child' && (
          <ChildScreen
            profile={active.profile}
            onSwitch={() => setActive(null)}
            onRemove={() => removeFromDevice(active.profile)}
          />
        )}
        {active?.kind === 'guest' && <GuestScreen onSwitch={() => setActive(null)} />}

        {active === null && (
          <section className="glass rounded-3xl p-6">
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

      <footer className="mt-8 text-center text-stone-400 text-xs">
        <p className="opacity-50">v{APP_VERSION}</p>
      </footer>
    </div>
  );
}

// Tijgerstrepen uit het logo, op dezelfde plaats aan de zijkanten
const STRIPES = [
  'M0 70 C70 80 120 110 150 150 C100 130 50 125 0 130 Z',
  'M0 230 C60 235 95 250 112 270 C70 262 35 265 0 278 Z',
  'M0 380 C70 370 120 345 150 312 C105 330 50 340 0 336 Z',
];

// Zelfde vorm als de spelerstegels, maar in grijs (Inloggen en Gast)
const GREY_TILE =
  'flex flex-col items-center gap-2 p-4 rounded-2xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800/60 dark:hover:bg-stone-800 transition-colors';

/** Rond bolletje in de gegeven kleur, met de tijgerstrepen uit het logo */
function StripedCircle({ color, children }: { color: string; children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className={`relative w-16 h-16 rounded-full overflow-hidden flex items-center justify-center shadow-md ${color}`}
    >
      <svg viewBox="0 0 512 512" className="absolute inset-0 w-full h-full">
        <g fill="#000" opacity="0.28">
          {STRIPES.map(d => (
            <path key={d} d={d} />
          ))}
          <g transform="translate(512 0) scale(-1 1)">
            {STRIPES.map(d => (
              <path key={d} d={d} />
            ))}
          </g>
        </g>
      </svg>
      <span className="relative flex items-center justify-center drop-shadow">{children}</span>
    </span>
  );
}

/** Gekleurd bolletje met de eerste letter van de speler */
function PlayerAvatar({ uid, firstName }: { uid: string; firstName: string }) {
  return (
    <StripedCircle color={avatarColor(uid)}>
      <span className="font-display text-3xl font-extrabold text-white">{initialOf(firstName)}</span>
    </StripedCircle>
  );
}

function CounterCard({ value, onTap, status }: { value: number; onTap: () => void; status: ReactNode }) {
  return (
    <div className="text-center space-y-4">
      <p className="text-stone-500 dark:text-stone-400 text-sm">Testteller (mijlpaal 1)</p>
      <motion.p key={value} initial={{ scale: 1.3 }} animate={{ scale: 1 }} className="font-display text-7xl font-extrabold tabular-nums">
        {value}
      </motion.p>
      <motion.button
        whileTap={{ scale: 0.93 }}
        onClick={onTap}
        className="px-8 py-4 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-display text-xl font-bold shadow-lg shadow-orange-600/30"
      >
        +1
      </motion.button>
      <div className="text-sm min-h-5">{status}</div>
    </div>
  );
}

function ChildScreen({ profile, onSwitch, onRemove }: { profile: StoredProfile; onSwitch: () => void; onRemove: () => void }) {
  const [counter, setCounter] = useState<CounterState | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setCounter(null);
    return subscribeCounter(openSession(profile.appName), profile.uid, setCounter, err => setError(err.message));
  }, [profile.appName, profile.uid]);

  const status = error ? (
    <span className="text-red-600 dark:text-red-400">Fout bij het laden: {error}</span>
  ) : counter?.pending ? (
    <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
      <CloudOff className="w-4 h-4" /> Nog niet opgeslagen online
    </span>
  ) : counter ? (
    <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
      <Check className="w-4 h-4" /> Opgeslagen in je account
    </span>
  ) : (
    <span className="text-stone-400">Laden…</span>
  );

  return (
    <section className="glass rounded-3xl p-6 space-y-6">
      <h2 className="font-display text-3xl font-bold text-center">Hallo {profile.firstName}! 🐯</h2>
      <CounterCard
        value={counter?.value ?? 0}
        onTap={() => incrementCounter(openSession(profile.appName), profile.uid).catch(err => setError(err.message))}
        status={status}
      />
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <button onClick={onSwitch} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 font-semibold text-sm">
          <ArrowLeftRight className="w-4 h-4" /> Wissel van speler
        </button>
        <button onClick={onRemove} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 font-semibold text-sm">
          <Trash2 className="w-4 h-4" /> Verwijder van dit toestel
        </button>
      </div>
    </section>
  );
}

function GuestScreen({ onSwitch }: { onSwitch: () => void }) {
  const [value, setValue] = useState(0);
  return (
    <section className="glass rounded-3xl p-6 space-y-6">
      <h2 className="font-display text-3xl font-bold text-center">Hallo gast! 👋</h2>
      <CounterCard
        value={value}
        onTap={() => setValue(v => v + 1)}
        status={<span className="text-stone-500 dark:text-stone-400">Als gast wordt niets bewaard.</span>}
      />
      <div className="flex justify-center">
        <button onClick={onSwitch} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 font-semibold text-sm">
          <ArrowLeftRight className="w-4 h-4" /> Wissel van speler
        </button>
      </div>
    </section>
  );
}
