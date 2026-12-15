# TypTijger 🐯

Een webapp waarmee kinderen stap voor stap blind leren typen op een Belgisch AZERTY-toetsenbord.

🔗 **Live:** [evensglenn.github.io/typtijger](https://evensglenn.github.io/typtijger/)

## Stand van zaken

**Mijlpaal 1** (nu): inloggen met Google per kind, profielkiezer ("Wie typt er?") om snel te wisselen op gedeelde toestellen, gastmodus en één testteller die synchroniseert tussen toestellen.

**Mijlpaal 2** (hierna): lessen van f/j tot zinnen, schermtoetsenbord met vingerkleuren, sterren op nauwkeurigheid, snelheidsrecords en een tijger die meegroeit.

## Lokaal draaien

**Vereisten:** Node.js, en voor de emulators Java 21+ (`brew install openjdk@21`).

```bash
npm install
npm run dev:local   # tegen de Firebase-emulators (testaccounts, geen echte gegevens)
npm run dev         # tegen het echte Firebase-project
```

De app draait op http://localhost:3000/typtijger/ (met `dev:local` op http://127.0.0.1:3000/typtijger/).

## Testen

```bash
npm test               # unit tests
npm run test:emulator  # ook de Firestore-regels, tegen de emulator
```

## Firebase

Zie [FIREBASE-SETUP.md](FIREBASE-SETUP.md) om het project aan te maken.

## Deployen

Elke push naar `main` bouwt en deployt naar GitHub Pages via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). De Firestore-regels publiceer je in de Firebase-console.

## Tech stack

React + TypeScript, Vite, Tailwind CSS v4, Motion, Firebase (Auth + Firestore), Vitest.
