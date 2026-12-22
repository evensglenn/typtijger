// Draait enkel tegen de emulator: npm run test:emulator
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { LESSONS } from '../src/lessons';
import { applyGame, applyRace, applyRound, emptyProgress } from '../src/progress';

const onEmulator = Boolean(process.env.FIRESTORE_EMULATOR_HOST);
const valid = () => ({ ...emptyProgress(), bijgewerkt: serverTimestamp() });

describe.skipIf(!onEmulator)('Firestore-regels', () => {
  let env: RulesTestEnvironment;

  beforeAll(async () => {
    env = await initializeTestEnvironment({
      projectId: process.env.RULES_TEST_PROJECT ?? 'demo-typtijger',
      firestore: { rules: readFileSync('firestore.rules', 'utf8') },
    });
  });
  beforeEach(() => env.clearFirestore());
  afterAll(() => env.cleanup());

  it('een kind leest, schrijft en wist zijn eigen voortgang', async () => {
    const db = env.authenticatedContext('jan').firestore();
    await assertSucceeds(setDoc(doc(db, 'users/jan'), valid()));
    await assertSucceeds(setDoc(doc(db, 'users/jan'), { ...valid(), bestStage: 6 }));
    await assertSucceeds(setDoc(doc(db, 'users/jan'), { ...valid(), goalDays: 31, outfit: 'piratenhoed', days: { '2026-03-09': 3 } }));
    // Een toestel met een oudere versie van de app kent de nieuwe velden niet
    const { days, goalDays, outfit, ...older } = valid();
    await assertSucceeds(setDoc(doc(db, 'users/jan'), older));
    // Een echte ronde, met de cijfers per toets erbij
    const played = applyRound(emptyProgress(), { lessonId: 1, chars: 4, errors: 1, bestStreak: 0, ms: 2000, asked: { f: 2, j: 2 }, missed: { f: 1 } }, 1).progress;
    await assertSucceeds(setDoc(doc(db, 'users/jan'), { ...played, bijgewerkt: serverTimestamp() }));
    await assertSucceeds(setDoc(doc(db, 'users/jan'), { ...applyGame(played, 12), bijgewerkt: serverTimestamp() }));
    // Alle lessen en beide spelen samen passen in de limiet van 30
    const stats = { chars: 40, errors: 0, bestStreak: 40, ms: 60000, asked: { e: 40 }, missed: {} };
    const all = LESSONS.reduce((progress, lesson) => applyRound(progress, { ...stats, lessonId: lesson.id }, 1).progress, emptyProgress());
    await assertSucceeds(setDoc(doc(db, 'users/jan'), { ...applyRace(applyGame(all, 12), { ...stats, lessonId: 401 }).progress, bijgewerkt: serverTimestamp() }));
    await assertSucceeds(getDoc(doc(db, 'users/jan')));
    await assertSucceeds(deleteDoc(doc(db, 'users/jan')));
  });

  it('een broer kan de gegevens van de ander niet lezen, wijzigen of wissen', async () => {
    await env.withSecurityRulesDisabled(ctx => setDoc(doc(ctx.firestore(), 'users/jan'), emptyProgress()));
    const pol = env.authenticatedContext('pol').firestore();
    await assertFails(getDoc(doc(pol, 'users/jan')));
    await assertFails(setDoc(doc(pol, 'users/jan'), valid()));
    await assertFails(deleteDoc(doc(pol, 'users/jan')));
  });

  it('weigert onbekende velden, te veel rondes en subcollecties', async () => {
    const db = env.authenticatedContext('jan').firestore();
    await assertFails(setDoc(doc(db, 'users/jan'), { ...valid(), extra: 'x' }));
    await assertFails(setDoc(doc(db, 'users/jan'), { ...valid(), recentRounds: Array(21).fill({}) }));
    await assertFails(setDoc(doc(db, 'users/jan'), { ...valid(), settings: { roundLength: 'kort', sound: true, x: 1 } }));
    await assertFails(setDoc(doc(db, 'users/jan'), { ...valid(), bestStage: 12 }));
    await assertFails(setDoc(doc(db, 'users/jan'), { ...valid(), days: Object.fromEntries(Array.from({ length: 15 }, (_, i) => [i, 1])) }));
    await assertFails(setDoc(doc(db, 'users/jan'), { ...valid(), goalDays: -1 }));
    await assertFails(setDoc(doc(db, 'users/jan'), { ...valid(), outfit: 'x'.repeat(21) }));
    await assertFails(setDoc(doc(db, 'users/jan/rondes/r1'), { a: 1 }));
  });

  it('zonder login mag niets', async () => {
    const anon = env.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(anon, 'users/jan')));
    await assertFails(setDoc(doc(anon, 'andere/x'), { a: 1 }));
  });
});
