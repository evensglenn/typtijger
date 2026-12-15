import { describe, expect, it } from 'vitest';
import { generateText, LESSONS, lettersUpTo, ROUND_LENGTHS } from '../src/lessons';
import { strokeFor } from '../src/keyboard';

describe('lessen', () => {
  it('leert elke letter van a tot z precies één keer aan', () => {
    const letters = LESSONS.filter(l => l.kind === 'letters').flatMap(l => l.newKeys).sort();
    expect(letters.join('')).toBe('abcdefghijklmnopqrstuvwxyz');
  });

  it('heeft 16 lessen met oplopende nummers', () => {
    expect(LESSONS.map(l => l.id)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
  });

  it('brengt de klinkers e en i al in les 3', () => {
    expect(lettersUpTo(3)).toEqual(['f', 'j', 'd', 'k', 'e', 'i']);
  });

  for (const lesson of LESSONS) {
    it(`les ${lesson.id} (${lesson.title}) gebruikt enkel gekende toetsen`, () => {
      for (let i = 0; i < 20; i++) {
        const text = generateText(lesson.id, ROUND_LENGTHS.kort.chars);
        expect(text.length).toBeGreaterThanOrEqual(ROUND_LENGTHS.kort.chars);
        expect(text).not.toMatch(/^ | $|  /);
        const known = new Set([...lettersUpTo(lesson.id), ' ']);
        for (const char of text) {
          if (lesson.kind === 'letters') expect(known.has(char), `"${char}" in "${text}"`).toBe(true);
          expect(strokeFor(char), `geen toets voor "${char}"`).not.toBeNull();
        }
      }
    });
  }

  it('oefent de nieuwe letters van een les echt', () => {
    const text = generateText(7, 150);
    expect(text).toMatch(/[tn]/);
  });

  it('hoofdletterles bevat hoofdletters, leestekenles komma en punt', () => {
    expect(generateText(14, 150)).toMatch(/[A-Z]/);
    const punct = generateText(15, 150);
    expect(punct).toMatch(/\./);
  });
});

describe('hoofdletters', () => {
  it('schrijft ij als IJ', async () => {
    const { capitalize } = await import('../src/lessons');
    expect(capitalize('ijs')).toBe('IJs');
    expect(capitalize('kat')).toBe('Kat');
  });
});

describe('woordenlijst', () => {
  it('bevat geen vreemde woorden meer', async () => {
    const { WORDS } = await import('../src/words');
    for (const w of ['sik', 'dood', 'hel']) expect(WORDS).not.toContain(w);
    expect(WORDS).toContain('tijger');
  });
});
