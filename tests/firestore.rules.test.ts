// Draait enkel tegen de emulator: npm run test:emulator
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const onEmulator = Boolean(process.env.FIRESTORE_EMULATOR_HOST);

describe.skipIf(!onEmulator)('Firestore-regels', () => {
  let env: RulesTestEnvironment;

  beforeAll(async () => {
    env = await initializeTestEnvironment({
      projectId: 'demo-typtijger',
      firestore: { rules: readFileSync('firestore.rules', 'utf8') },
    });
  });
  beforeEach(() => env.clearFirestore());
  afterAll(() => env.cleanup());

  it('een kind leest en schrijft zijn eigen gegevens', async () => {
    const db = env.authenticatedContext('jan').firestore();
    await assertSucceeds(setDoc(doc(db, 'users/jan'), { teller: 1 }));
    await assertSucceeds(getDoc(doc(db, 'users/jan')));
    await assertSucceeds(setDoc(doc(db, 'users/jan/rondes/r1'), { sterren: 3 }));
  });

  it('een broer kan de gegevens van de ander niet lezen of wijzigen', async () => {
    const pol = env.authenticatedContext('pol').firestore();
    await assertFails(getDoc(doc(pol, 'users/jan')));
    await assertFails(setDoc(doc(pol, 'users/jan'), { teller: 99 }));
    await assertFails(getDoc(doc(pol, 'users/jan/rondes/r1')));
  });

  it('zonder login mag niets', async () => {
    const anon = env.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(anon, 'users/jan')));
    await assertFails(setDoc(doc(anon, 'andere/x'), { a: 1 }));
  });
});
