import { describe, expect, it } from 'vitest';
import { FOCUS_LESSON, generateFocusText, generateText, getLesson, raceText, LESSONS, lessonLabel, lettersUpTo, nextLessonId, previousLessonId, ROUND_LENGTHS } from '../src/lessons';
import { strokeFor } from '../src/keyboard';

describe('lessen', () => {
  it('leert elke letter van a tot z precies één keer aan', () => {
    const letters = LESSONS.filter(l => l.kind === 'letters').flatMap(l => l.newKeys).sort();
    expect(letters.join('')).toBe('abcdefghijklmnopqrstuvwxyz');
  });

  it('heeft 20 lessen met vaste nummers en 6 herhalingen ertussen', () => {
    expect(LESSONS.map(l => l.id)).toEqual([1, 2, 3, 101, 4, 5, 6, 102, 7, 8, 9, 103, 10, 11, 12, 13, 104, 14, 15, 16, 105, 17, 18, 19, 20, 106]);
    expect(new Set(LESSONS.map(l => l.id)).size).toBe(26);
  });

  it('volgt de leerlijn, niet de nummers', () => {
    expect(nextLessonId(3)).toBe(101);
    expect(nextLessonId(101)).toBe(4);
    expect(previousLessonId(4)).toBe(101);
    expect(previousLessonId(1)).toBeNull();
    expect(nextLessonId(105)).toBe(17);
    expect(nextLessonId(106)).toBeNull();
    expect(lessonLabel(7)).toBe('Les 7');
    expect(lessonLabel(102)).toBe('Herhaling 2');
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
          if (lesson.kind === 'letters' || (lesson.kind === 'review' && lesson.id < 105)) {
            expect(known.has(char), `"${char}" in "${text}"`).toBe(true);
          }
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

describe('bovenste rij', () => {
  it('les 17 en 18 gebruiken allebei hun nieuwe tekens', () => {
    const texts = (id: number) => Array.from({ length: 20 }, () => generateText(id, 80)).join('');
    for (const char of '?!') expect(texts(17)).toContain(char);
    for (let i = 0; i < 20; i++) expect(generateText(18, 40)).toMatch(/é.*è|è.*é/);
  });

  it('les 19 blijft bij 1 tot 5, les 20 oefent 6 tot 0 en getallen zijn altijd juist geschreven', () => {
    for (let i = 0; i < 50; i++) {
      expect(generateText(19, 80)).not.toMatch(/[06-9]/);
      const text = generateText(20, 150);
      for (const digit of '67890') expect(text).toContain(digit);
      expect(text).not.toMatch(/\b0|\b1 /);
    }
  });

  it('toetsen volgen het Belgische Apple-toetsenbord', () => {
    expect([strokeFor('é')!.key.id, strokeFor('è')!.key.id, strokeFor('!')!.key.id]).toEqual(['é', 'è', '!']);
    expect(strokeFor('?')).toMatchObject({ key: { id: ',' }, shiftKey: { id: 'shiftLeft' } });
    expect(strokeFor('1')).toMatchObject({ key: { id: '&' }, shiftKey: { id: 'shiftRight' } });
    expect(strokeFor('0')).toMatchObject({ key: { id: 'à' }, shiftKey: { id: 'shiftLeft' } });
  });
});

describe('race', () => {
  it('gaat pas open met genoeg woorden en gebruikt enkel gekende letters', () => {
    expect(raceText(lettersUpTo(1))).toBeNull();
    const known = lettersUpTo(6);
    const text = raceText(known)!;
    expect(text.length).toBeGreaterThanOrEqual(60);
    expect([...text].every(char => char === ' ' || known.includes(char))).toBe(true);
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
    for (const word of WORDS) expect(word).toMatch(/^[a-z]+$/);
  });
});

describe('herhalingen', () => {
  it('Herhaling 1 gebruikt enkel f j d k e i', () => {
    expect(lettersUpTo(101)).toEqual(['f', 'j', 'd', 'k', 'e', 'i']);
  });

  it('laat de toetsen die je vaak mist extra terugkomen', () => {
    const count = (text: string, char: string) => [...text].filter(c => c === char).length;
    let withWeak = 0;
    let without = 0;
    for (let i = 0; i < 30; i++) {
      withWeak += count(generateText(102, 150, ['u']), 'u');
      without += count(generateText(102, 150, []), 'u');
    }
    expect(withWeak).toBeGreaterThan(without * 1.3);
  });

  it('negeert zwakke toetsen die je in deze herhaling nog niet kent', () => {
    for (let i = 0; i < 10; i++) expect(generateText(101, 80, ['z', 'x'])).not.toMatch(/[zx]/);
  });

  it('de grote herhaling heeft hoofdletters en punten', () => {
    const text = generateText(105, 150, ['m']);
    expect(text).toMatch(/[A-Z]/);
    expect(text).toMatch(/\./);
  });
});

describe('oefening op maat', () => {
  it('bevat elke moeilijke toets, en enkel gekende letters', () => {
    for (const [lessonId, focus] of [[1, ['j']], [6, ['u', 'a']], [13, ['q', 'x', 'y', 'w']]] as [number, string[]][]) {
      const known = lettersUpTo(lessonId);
      for (let i = 0; i < 50; i++) {
        const text = generateFocusText(40, focus, known);
        expect(text.length).toBeGreaterThanOrEqual(40);
        for (const key of focus) expect(text).toContain(key);
        expect([...text].every(char => char === ' ' || known.includes(char))).toBe(true);
      }
    }
  });

  it('staat los van de leerlijn', () => {
    expect(nextLessonId(FOCUS_LESSON.id)).toBeNull();
    expect(getLesson(FOCUS_LESSON.id)).toBe(FOCUS_LESSON);
  });
});
