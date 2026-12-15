import { describe, expect, it } from 'vitest';
import { addProfile, AVATAR_COLORS, avatarColor, firstNameFrom, initialOf, loadProfiles, PROFILES_KEY, removeProfile, saveProfiles } from '../src/profiles';

const memoryStore = (initial: Record<string, string> = {}) => {
  const data = { ...initial };
  return { getItem: (k: string) => data[k] ?? null, setItem: (k: string, v: string) => void (data[k] = v), data };
};

const jan = { appName: 'kind-a', uid: 'uid-jan', firstName: 'Jan' };
const pol = { appName: 'kind-b', uid: 'uid-pol', firstName: 'Pol' };

describe('profielen', () => {
  it('bewaart en laadt de lijst', () => {
    const store = memoryStore();
    saveProfiles(store, [jan, pol]);
    expect(loadProfiles(store)).toEqual([jan, pol]);
  });

  it('negeert kapotte of vreemde opslag', () => {
    expect(loadProfiles(memoryStore({ [PROFILES_KEY]: '{kapot' }))).toEqual([]);
    expect(loadProfiles(memoryStore({ [PROFILES_KEY]: '[{"uid":1}, null]' }))).toEqual([]);
  });

  it('voegt hetzelfde account geen tweede keer toe', () => {
    const first = addProfile([], jan);
    expect(first).toEqual({ profiles: [jan], duplicate: false });
    const again = addProfile(first.profiles, { ...jan, appName: 'kind-c' });
    expect(again).toEqual({ profiles: [jan], duplicate: true });
  });

  it('verwijdert enkel het gekozen profiel', () => {
    expect(removeProfile([jan, pol], 'kind-a')).toEqual([pol]);
  });

  it('haalt de voornaam uit de Google-naam', () => {
    expect(firstNameFrom('Jan Peeters')).toBe('Jan');
    expect(firstNameFrom('  ')).toBe('Speler');
    expect(firstNameFrom(null)).toBe('Speler');
  });
});

describe('letterbolletje', () => {
  it('geeft hetzelfde account altijd dezelfde kleur', () => {
    expect(avatarColor('uid-jan')).toBe(avatarColor('uid-jan'));
    expect(AVATAR_COLORS).toContain(avatarColor('uid-pol'));
  });

  it('toont de eerste letter als hoofdletter', () => {
    expect(initialOf('jan')).toBe('J');
    expect(initialOf('Émile')).toBe('É');
    expect(initialOf('')).toBe('?');
  });
});
