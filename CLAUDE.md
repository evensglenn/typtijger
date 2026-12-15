# Richtlijnen voor Claude

## Versie ophogen bij elke wijziging

Hoog bij elke wijziging aan de app de getoonde versie op (patch-versie, bv. 1.13.5 → 1.13.6), in dezelfde branch als de wijziging:

```sh
npm version patch --no-git-tag-version
node scripts/sync-version.mjs
```

Dit werkt `package.json`, `package-lock.json` en `public/version.json` bij. De versie wordt onderaan in de app getoond (`v{APP_VERSION}`).

## Git

Enkel committen met toestemming van Glenn, en nooit zelf pushen: een push naar `main` deployt meteen naar GitHub Pages.

## Controles

- `npx tsc --noEmit` en `npm test` (unit tests).
- Voor een push ook de **gebouwde** versie testen (`npm run build && npx vite preview`): de ontwikkelserver verbergt fouten in de bundel, zoals de crash door Firebase op te splitsen in meerdere chunks (v1.1.0).
- Bij wijzigingen aan `firestore.rules` of Firestore-code: `npm run test:emulator` (Java 21+, `scripts/emulators.mjs` vindt Homebrew's openjdk@21).
- `npm run dev:local` draait de app tegen de Firebase-emulators (demoproject `demo-typtijger`), zonder de echte gegevens van de kinderen te raken. `npm run dev` gebruikt het echte project.
- Wijzigt `firestore.rules`, dan moet Glenn de regels ook in de Firebase-console publiceren (zie FIREBASE-SETUP.md).

## Ontwerpkeuzes

Elk kind logt in met zijn eigen Google-account (Family Link). Om vlot te wisselen op gedeelde toestellen heeft elk kind een eigen Firebase-app-instantie (`src/firebase.ts`, `src/profiles.ts`), zodat alle sessies naast elkaar onthouden blijven. Login gebeurt via popup (redirect werkt niet betrouwbaar op iPad/WebKit).
