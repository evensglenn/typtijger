# TypTijger 🐯

Een webapp waarmee kinderen stap voor stap blind leren typen op een Belgisch AZERTY-toetsenbord.

🔗 **Live:** [evensglenn.github.io/typtijger](https://evensglenn.github.io/typtijger/)

## Functies

- **Wie typt er?** Elk kind logt één keer per toestel in met zijn eigen Google-account (Family Link); daarna wissel je met één tik. Gasten spelen zonder opslag.
- **20 lessen** op Belgisch AZERTY: f/j, d/k, e/i, s/l, r/u, a/o, t/n, g/h, m/p, z/v, b/c, w/q, x/y, hoofdletters, komma en punt, zinnen, ? en !, é en è, cijfers. De bovenste rij volgt een Belgisch Apple-toetsenbord. Klinkers komen vroeg, zodat er snel echte woorden zijn.
- **6 herhalingen** (na les 3, 6, 9, 13, 16 en 20) met alle letters tot dan toe; de toetsen die het kind vaak mist, komen extra terug.
- **Mijn moeilijke toetsen:** een extra ronde op maat met de letters die het kind de laatste 20 rondes vaak miste. Gaat een letter weer vlot, dan verdwijnt ze vanzelf.
- **Woordenregen:** een spel waarin je vallende woorden vangt door ze te typen, met enkel geoefende letters en op het tempo van het kind.
- **Race:** een korte tekst op snelheid, tegen een grijze tijger die zo snel loopt als je eigen record.
- **15 verhaaltjes** om helemaal te typen, open samen met les 16, en **6 mopjes** vanaf les 18.
- **Zo groei je:** nauwkeurigheid en snelheid van de laatste 20 rondes in twee grafiekjes.
- **Junglepad:** de lessen als een pad met de tijger op de huidige plek, en hoeveel goede rondes er nog nodig zijn. Drie tabs: Leren, Spelen en Ik. Wissen en verwijderen zitten achter een klein ouderslot.
- **Schermtoetsenbord met vingerkleuren.** Getekende handen tonen welke vinger je gebruikt. In de eerste ronde van een les licht de toets op; daarna pas na 3 seconden aarzelen of twee fouten op dezelfde toets, zodat je echt blind leert typen.
- **Na een fout ga je pas verder met de juiste toets** (geen Backspace nodig).
- **Sterren op nauwkeurigheid** (85%, 92%, 97%), snelheid als persoonlijk record per les. De volgende les gaat open na 2 rondes met ⭐⭐ of 4 rondes met ⭐.
- **Een tijger die meegroeit** in 10 fases op het totaal aantal sterren, en nooit krimpt.
- **Dagdoel van 3 rondes** met een sticker als beloning, een weekoverzicht (4 dagen is een goede week, een dag missen mag) en accessoires voor de tijger. Woordenregen en de race tellen niet mee.
- Rondelengte en geluid per kind, waarschuwing bij Caps Lock of een toetsenbord dat op QWERTY staat.
- Opent en werkt ook zonder internet zodra je de app één keer online opende en inlogde; synchroniseert tussen toestellen via Firebase.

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

Elke push naar `main` test, bouwt en deployt naar GitHub Pages via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). Faalt een test, dan gaat er niets online. Op een pull request draaien dezelfde controles zonder deploy. De Firestore-regels publiceer je in de Firebase-console.

## Tech stack

React + TypeScript, Vite, Tailwind CSS v4, Motion, Firebase (Auth + Firestore), Vitest.
