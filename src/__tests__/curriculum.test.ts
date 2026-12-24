import { describe, expect, it } from 'vitest';
import { CHAPTERS_META, COURSE_INFO, loadChapterContent } from '../data/chaptersIndex';
import type { ChapterNumber } from '../types/curriculum';

describe('CNXHKH curriculum data integrity', () => {
  it('covers all 7 chapters with matching metadata counts and no em dashes', async () => {
    expect(CHAPTERS_META).toHaveLength(7);

    const courseJson = JSON.stringify({ COURSE_INFO, CHAPTERS_META });
    expect(courseJson).not.toContain('—');

    for (const meta of CHAPTERS_META) {
      const content = await loadChapterContent(meta.number as ChapterNumber);
      expect(content.number).toBe(meta.number);
      expect(content.outline.length).toBeGreaterThanOrEqual(3);
      expect(content.essays).toHaveLength(meta.essayCount);
      expect(content.quizzes).toHaveLength(meta.quizCount);

      const chapterJson = JSON.stringify(content);
      expect(chapterJson).not.toContain('—');

      const essayIds = new Set<string>();
      for (const essay of content.essays) {
        expect(essayIds.has(essay.id)).toBe(false);
        essayIds.add(essay.id);
        expect(essay.prompt.trim().length).toBeGreaterThan(10);
        expect(essay.sourceNote.trim().length).toBeGreaterThan(3);
        expect(essay.quickHints.length).toBeGreaterThan(0);
        expect(essay.keyPoints.length).toBeGreaterThanOrEqual(3);
        expect(essay.referenceAnswer.length).toBeGreaterThanOrEqual(2);
      }

      const quizIds = new Set<string>();
      for (const quiz of content.quizzes) {
        expect(quizIds.has(quiz.id)).toBe(false);
        quizIds.add(quiz.id);
        expect(quiz.question.trim().length).toBeGreaterThan(10);
        expect(quiz.options).toHaveLength(4);
        expect(new Set(quiz.options).size).toBe(4);
        expect([0, 1, 2, 3]).toContain(quiz.correctIndex);
        expect(quiz.explanation.trim().length).toBeGreaterThan(10);
        expect(quiz.sourceNote.trim().length).toBeGreaterThan(3);
      }
    }
  });

  it('includes Dân tộc, Tôn giáo, and Quan hệ DT-TG topics inside Chương 6', async () => {
    const ch6 = await loadChapterContent(6);
    const essayTopics = new Set(ch6.essays.map((e) => e.topicGroup));
    const quizTopics = new Set(ch6.quizzes.map((q) => q.topicGroup));

    expect(essayTopics).toEqual(new Set(['dan_toc', 'ton_giao', 'quan_he_dt_tg']));
    expect(quizTopics).toEqual(new Set(['dan_toc', 'ton_giao', 'quan_he_dt_tg']));
  });
});
