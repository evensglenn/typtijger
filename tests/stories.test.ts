import { describe, expect, it } from 'vitest';
import { getLesson, LESSONS, lessonLabel, nextLessonId } from '../src/lessons';
import { applyRound, emptyProgress } from '../src/progress';
import { JOKES, STORIES } from '../src/stories';
import { SENTENCES } from '../src/words';

describe('zinnen en verhaaltjes', () => {
  it('gebruiken enkel tekens die al aangeleerd zijn', () => {
    for (const text of [...SENTENCES, ...STORIES.map(story => story.text)]) {
      expect(text).toMatch(/^[A-Z][A-Za-z ,.]*\.$/);
      expect(text).not.toMatch(/ {2}/);
    }
  });

  it('mopjes gebruiken ook ? en !, maar geen andere tekens', () => {
    for (const joke of JOKES) expect(joke.text).toMatch(/^[A-Z][A-Za-z ,.?!]*[.!]$/);
    expect(lessonLabel(JOKES[0].id)).toBe('Mopje');
  });

  it('komen niet dubbel voor', () => {
    expect(new Set(SENTENCES).size).toBe(SENTENCES.length);
    const all = [...STORIES, ...JOKES];
    expect(new Set(all.map(story => story.id)).size).toBe(all.length);
    expect(all.some(story => LESSONS.some(lesson => lesson.id === story.id))).toBe(false);
  });

  it('een verhaaltje blijft kort genoeg voor één ronde', () => {
    for (const story of STORIES) {
      expect(story.text.length).toBeGreaterThanOrEqual(120);
      expect(story.text.length).toBeLessThanOrEqual(180);
    }
  });

  it('een verhaaltje staat los van de leerlijn en de tijger', () => {
    const story = STORIES[0];
    expect([getLesson(story.id).title, lessonLabel(story.id), nextLessonId(story.id)]).toEqual([story.title, 'Verhaaltje', null]);
    const { progress } = applyRound(emptyProgress(), { lessonId: story.id, chars: 100, errors: 0, bestStreak: 0, ms: 60000, asked: { a: 5 }, missed: {} }, 1);
    expect(progress.lessons).toEqual({});
    expect(progress.recentRounds[0].lessonId).toBe(story.id);
  });
});
