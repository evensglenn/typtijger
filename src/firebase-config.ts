// Config van het Firebase-project "typtijger".
// Invullen na het aanmaken van het project: Projectinstellingen → Algemeen → Jouw apps → Web-app.
// Dit zijn geen geheimen: de beveiliging zit in firestore.rules.
export const firebaseConfig = {
  apiKey: 'AIzaSyCO2K3m9TVZx6cKAYikTuHNbWNWMZM1pDk',
  authDomain: 'typtijger-b208d.firebaseapp.com',
  projectId: 'typtijger-b208d',
  storageBucket: 'typtijger-b208d.firebasestorage.app',
  messagingSenderId: '634016855711',
  appId: '1:634016855711:web:a64fa2f21cf242f19894aa',
};

export const USE_EMULATORS = import.meta.env.VITE_USE_EMULATORS === 'true';

/** Met de emulators werkt de app ook zonder echt project (demoproject, geen echte gegevens) */
export const isFirebaseConfigured = USE_EMULATORS || firebaseConfig.apiKey !== '';

export const activeConfig = USE_EMULATORS
  ? { apiKey: 'demo-key', authDomain: '127.0.0.1', projectId: 'demo-typtijger', appId: 'demo-app' }
  : firebaseConfig;
