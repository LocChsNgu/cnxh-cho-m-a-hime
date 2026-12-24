export type ChapterNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type ChapterExamTag = 'midterm_and_final' | 'final_only';

export type Chapter6Topic = 'dan_toc' | 'ton_giao' | 'quan_he_dt_tg';

export type StudyModeTab = 'tu-luan' | 'trac-nghiem';

export interface OutlineSection {
  id: string;
  title: string;
  isSelfStudy?: boolean;
  subPoints: string[];
  topicGroup?: Chapter6Topic;
}

export interface EssayQuestion {
  id: string;
  prompt: string;
  sourceNote: string;
  topicGroup?: Chapter6Topic;
  quickHints: string[];
  keyPoints: string[];
  referenceAnswer: string[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  sourceNote: string;
  topicGroup?: Chapter6Topic;
}

export interface ChapterMeta {
  number: ChapterNumber;
  slug: string;
  title: string;
  shortTitle: string;
  examTag: ChapterExamTag;
  slideSourceFiles: string[];
  summary: string;
  essayCount: number;
  quizCount: number;
}

export interface ChapterContent {
  number: ChapterNumber;
  outline: OutlineSection[];
  essays: EssayQuestion[];
  quizzes: QuizQuestion[];
}

export type EssayReviewStatus = 'needs_review' | 'mastered';

export interface EssayDraftRecord {
  text: string;
  updatedAt: number;
  status?: EssayReviewStatus;
}

export interface ChapterQuizProgress {
  answers: Record<string, number>;
  submitted: boolean;
}

export interface StudyProgressState {
  essayDrafts: Record<string, EssayDraftRecord>;
  quizByChapter: Record<number, ChapterQuizProgress>;
}
