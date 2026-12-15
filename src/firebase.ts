import { deleteApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  connectAuthEmulator,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  clearIndexedDbPersistence,
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  initializeFirestore,
  onSnapshot,
  persistentLocalCache,
  persistentMultipleTabManager,
  serverTimestamp,
  setDoc,
  terminate,
  type Firestore,
} from 'firebase/firestore';
import { activeConfig, USE_EMULATORS } from './firebase-config';
import { normalizeProgress } from './progress';
import type { Progress } from './types';

export interface ProfileSession {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
}

const sessions = new Map<string, ProfileSession>();

/** Open (of hergebruik) de Firebase-instantie van één kind. Synchroon, zodat een login-popup meteen kan volgen. */
export function openSession(appName: string): ProfileSession {
  const existing = sessions.get(appName);
  if (existing) return existing;

  const app = getApps().find(a => a.name === appName) ?? initializeApp(activeConfig, appName);
  const auth = getAuth(app);
  // Gegevens blijven op het toestel bewaard, zodat oefenen ook offline lukt
  const db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  });
  if (USE_EMULATORS) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
  }

  const session = { app, auth, db };
  sessions.set(appName, session);
  return session;
}

/** Wacht tot Firebase weet of deze sessie nog ingelogd is */
export function currentUser(session: ProfileSession): Promise<User | null> {
  return new Promise(resolve => {
    const unsubscribe = onAuthStateChanged(session.auth, user => {
      unsubscribe();
      resolve(user);
    });
  });
}

export function signInChild(session: ProfileSession): Promise<User> {
  const provider = new GoogleAuthProvider();
  // Altijd laten kiezen welk account, anders logt de browser stil in met het vorige
  provider.setCustomParameters({ prompt: 'select_account' });
  return signInWithPopup(session.auth, provider).then(result => result.user);
}

/** Kind van dit toestel verwijderen: uitloggen en de lokale kopie van zijn gegevens wissen */
export async function closeSession(appName: string, { signOutUser }: { signOutUser: boolean }) {
  const session = sessions.get(appName);
  if (!session) return;
  sessions.delete(appName);
  if (signOutUser) await signOut(session.auth).catch(() => {});
  await terminate(session.db).catch(() => {});
  await clearIndexedDbPersistence(session.db).catch(() => {});
  await deleteApp(session.app).catch(() => {});
}

// Voortgang van één kind: het document users/{uid}

export function subscribeProgress(
  session: ProfileSession,
  uid: string,
  onChange: (progress: Progress, pending: boolean) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    doc(session.db, 'users', uid),
    { includeMetadataChanges: true },
    snapshot => onChange(normalizeProgress(snapshot.data() as Partial<Progress> | undefined), snapshot.metadata.hasPendingWrites),
    onError,
  );
}

/** Niet afwachten: offline wordt dit pas verstuurd als er weer verbinding is */
export function saveProgress(session: ProfileSession, uid: string, progress: Progress) {
  return setDoc(doc(session.db, 'users', uid), { ...progress, bijgewerkt: serverTimestamp() });
}

export function deleteProgress(session: ProfileSession, uid: string) {
  return deleteDoc(doc(session.db, 'users', uid));
}
