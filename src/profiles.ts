// De lijst van kinderen die op dit toestel ingelogd zijn.
// Elk profiel heeft een eigen Firebase-app-instantie (appName), zodat elke Google-sessie
// apart onthouden blijft en wisselen geen nieuwe login vraagt.

export interface StoredProfile {
  /** Naam van de Firebase-app-instantie voor dit kind */
  appName: string;
  uid: string;
  firstName: string;
}

export const PROFILES_KEY = 'typtijger-profielen';

type KeyValueStore = Pick<Storage, 'getItem' | 'setItem'>;

const isProfile = (value: unknown): value is StoredProfile => {
  const p = value as StoredProfile;
  return typeof p?.appName === 'string' && typeof p?.uid === 'string' && typeof p?.firstName === 'string';
};

export function loadProfiles(store: KeyValueStore): StoredProfile[] {
  try {
    const parsed = JSON.parse(store.getItem(PROFILES_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter(isProfile) : [];
  } catch {
    return [];
  }
}

export function saveProfiles(store: KeyValueStore, profiles: StoredProfile[]) {
  try {
    store.setItem(PROFILES_KEY, JSON.stringify(profiles));
  } catch {
    // Opslag vol of geblokkeerd: dan moet het kind de volgende keer opnieuw inloggen
  }
}

/** Voeg een profiel toe; een account dat er al staat, wordt niet dubbel toegevoegd */
export function addProfile(profiles: StoredProfile[], profile: StoredProfile): { profiles: StoredProfile[]; duplicate: boolean } {
  if (profiles.some(p => p.uid === profile.uid)) return { profiles, duplicate: true };
  return { profiles: [...profiles, profile], duplicate: false };
}

export function removeProfile(profiles: StoredProfile[], appName: string): StoredProfile[] {
  return profiles.filter(p => p.appName !== appName);
}

/** "Jan Peeters" → "Jan"; zonder naam van Google wordt het "Speler" */
export function firstNameFrom(displayName: string | null | undefined): string {
  const first = displayName?.trim().split(/\s+/)[0];
  return first ? first : 'Speler';
}

export function newAppName(): string {
  return `kind-${Math.random().toString(36).slice(2, 10)}`;
}

// Achtergrondkleuren voor de letterbolletjes van de spelers (volledige klassen, zodat Tailwind ze vindt)
export const AVATAR_COLORS = [
  'bg-rose-500',
  'bg-sky-500',
  'bg-emerald-500',
  'bg-violet-500',
  'bg-amber-500',
  'bg-teal-500',
  'bg-fuchsia-500',
  'bg-indigo-500',
  'bg-lime-600',
  'bg-cyan-600',
];

/** Willekeurig ogende, maar vaste kleur per account: op elk toestel dezelfde */
export function avatarColor(uid: string): string {
  let hash = 0;
  for (const char of uid) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

export const initialOf = (firstName: string) => firstName.trim().charAt(0).toUpperCase() || '?';
