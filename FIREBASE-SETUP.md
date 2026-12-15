# Firebase instellen voor TypTijger

Eenmalig, in de [Firebase-console](https://console.firebase.google.com) (ongeveer 10 minuten).
Het project heet `typtijger-b208d`. De console wijzigt soms van indeling: gebruik de rechtstreekse links of de zoekbalk bovenaan.

1. **Project aanmaken**: "Project toevoegen", naam `typtijger`. Google Analytics mag uit.
2. **Web-app registreren** (✅ gedaan): Projectoverzicht → het `</>`-icoon → bijnaam `TypTijger`, Firebase Hosting **niet** aanvinken.
   Kopieer het `firebaseConfig`-blok en plak de waarden in [`src/firebase-config.ts`](src/firebase-config.ts) (of geef ze aan Claude).
3. **Google-login aanzetten**: [Authentication → Sign-in method](https://console.firebase.google.com/project/typtijger-b208d/authentication/providers) (in het menu: Security → Authentication) → Aan de slag → tab *Sign-in method* → Google → Inschakelen,
   kies je eigen e-mailadres als ondersteunings-e-mail → Opslaan.
4. **Toegestane domeinen**: [Authentication → Settings](https://console.firebase.google.com/project/typtijger-b208d/authentication/settings) → *Authorized domains* → Domein toevoegen: `evensglenn.github.io`.
   (`localhost` staat er standaard al; voeg ook `127.0.0.1` toe.)
5. **Firestore aanmaken**: [Firestore](https://console.firebase.google.com/project/typtijger-b208d/firestore) (in het menu: Databases & Storage → Firestore) → Database maken → **Production mode** → locatie `europe-west1 (Belgium)`.
6. **Regels plakken**: Firestore → tab *Rules* → vervang alles door de inhoud van [`firestore.rules`](firestore.rules) → Publiceren.

7. **API-sleutel beperken** (aanbevolen): [Google Cloud → Credentials](https://console.cloud.google.com/apis/credentials?project=typtijger-b208d) → *Browser key* →
   *Website restrictions* met exact deze vier regels:
   - `evensglenn.github.io/*`
   - `localhost:3000/*`
   - `127.0.0.1:3000/*`
   - `typtijger-b208d.firebaseapp.com/*` ← **niet vergeten**: het Google-loginvenster draait op dit domein.
     Zonder deze regel faalt de login met "The requested action is invalid".

## Family Link

Op [families.google.com](https://families.google.com) (of in de Family Link-app), per kind:
Accountinstellingen → *Inloggen met Google* (apps en sites van derden) → toestaan.
Bij de eerste login vraagt Google mogelijk nog jouw goedkeuring als ouder.

## Wat gebeurt er met de gegevens?

Per kind enkel een document `users/{uid}` met zijn voortgang. Geen e-mail, geen foto.
De regels in `firestore.rules` zorgen dat elk kind alleen zijn eigen document kan lezen en schrijven.
