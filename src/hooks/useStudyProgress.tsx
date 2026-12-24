import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  ChapterNumber,
  ChapterQuizProgress,
  EssayReviewStatus,
  StudyProgressState,
} from '../types/curriculum';

const PROGRESS_STORAGE_KEY = 'cnxhkh_progress_v1';

const EMPTY_PROGRESS: StudyProgressState = {
  essayDrafts: {},
  quizByChapter: {},
};

function readInitialProgress(): StudyProgressState {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StudyProgressState>;
    if (!parsed || typeof parsed !== 'object') return EMPTY_PROGRESS;
    return {
      essayDrafts:
        parsed.essayDrafts && typeof parsed.essayDrafts === 'object' ? parsed.essayDrafts : {},
      quizByChapter:
        parsed.quizByChapter && typeof parsed.quizByChapter === 'object'
          ? parsed.quizByChapter
          : {},
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

interface StudyProgressContextValue {
  progress: StudyProgressState;
  updateEssayText: (questionId: string, text: string) => void;
  setEssayStatus: (questionId: string, status: EssayReviewStatus | undefined) => void;
  clearEssayDraft: (questionId: string) => void;
  getChapterQuizProgress: (chapterNumber: ChapterNumber) => ChapterQuizProgress;
  setQuizAnswer: (chapterNumber: ChapterNumber, questionId: string, optionIndex: number) => void;
  setQuizSubmitted: (chapterNumber: ChapterNumber, submitted: boolean) => void;
  resetChapterQuiz: (chapterNumber: ChapterNumber) => void;
}

const StudyProgressContext = createContext<StudyProgressContextValue | null>(null);

export function StudyProgressProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<StudyProgressState>(readInitialProgress);

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Bo qua neu trinh duyet chan luu tru hoac day quota
    }
  }, [progress]);

  const updateEssayText = useCallback((questionId: string, text: string) => {
    setProgress((prev) => {
      const existing = prev.essayDrafts[questionId];
      return {
        ...prev,
        essayDrafts: {
          ...prev.essayDrafts,
          [questionId]: {
            text,
            updatedAt: Date.now(),
            status: existing?.status,
          },
        },
      };
    });
  }, []);

  const setEssayStatus = useCallback(
    (questionId: string, status: EssayReviewStatus | undefined) => {
      setProgress((prev) => {
        const existing = prev.essayDrafts[questionId];
        return {
          ...prev,
          essayDrafts: {
            ...prev.essayDrafts,
            [questionId]: {
              text: existing?.text ?? '',
              updatedAt: Date.now(),
              status,
            },
          },
        };
      });
    },
    [],
  );

  const clearEssayDraft = useCallback((questionId: string) => {
    setProgress((prev) => {
      const nextDrafts = { ...prev.essayDrafts };
      delete nextDrafts[questionId];
      return {
        ...prev,
        essayDrafts: nextDrafts,
      };
    });
  }, []);

  const getChapterQuizProgress = useCallback(
    (chapterNumber: ChapterNumber): ChapterQuizProgress => {
      return (
        progress.quizByChapter[chapterNumber] ?? {
          answers: {},
          submitted: false,
        }
      );
    },
    [progress.quizByChapter],
  );

  const setQuizAnswer = useCallback(
    (chapterNumber: ChapterNumber, questionId: string, optionIndex: number) => {
      setProgress((prev) => {
        const current = prev.quizByChapter[chapterNumber] ?? {
          answers: {},
          submitted: false,
        };
        return {
          ...prev,
          quizByChapter: {
            ...prev.quizByChapter,
            [chapterNumber]: {
              ...current,
              answers: {
                ...current.answers,
                [questionId]: optionIndex,
              },
            },
          },
        };
      });
    },
    [],
  );

  const setQuizSubmitted = useCallback((chapterNumber: ChapterNumber, submitted: boolean) => {
    setProgress((prev) => {
      const current = prev.quizByChapter[chapterNumber] ?? {
        answers: {},
        submitted: false,
      };
      return {
        ...prev,
        quizByChapter: {
          ...prev.quizByChapter,
          [chapterNumber]: {
            ...current,
            submitted,
          },
        },
      };
    });
  }, []);

  const resetChapterQuiz = useCallback((chapterNumber: ChapterNumber) => {
    setProgress((prev) => {
      const nextQuiz = { ...prev.quizByChapter };
      delete nextQuiz[chapterNumber];
      return {
        ...prev,
        quizByChapter: nextQuiz,
      };
    });
  }, []);

  return (
    <StudyProgressContext.Provider
      value={{
        progress,
        updateEssayText,
        setEssayStatus,
        clearEssayDraft,
        getChapterQuizProgress,
        setQuizAnswer,
        setQuizSubmitted,
        resetChapterQuiz,
      }}
    >
      {children}
    </StudyProgressContext.Provider>
  );
}

export function useStudyProgress() {
  const ctx = useContext(StudyProgressContext);
  if (!ctx) {
    throw new Error('useStudyProgress phai duoc dung ben trong StudyProgressProvider');
  }
  return ctx;
}
