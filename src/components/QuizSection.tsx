import { useMemo, useState } from 'react';
import { useStudyProgress } from '../hooks/useStudyProgress';
import type { ChapterNumber, QuizQuestion } from '../types/curriculum';
import { EmptyState } from './StateFeedback';

type QuizMode = 'instant' | 'exam';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

const TOPIC_LABELS: Record<string, string> = {
  dan_toc: 'Phần I: Dân tộc',
  ton_giao: 'Phần II: Tôn giáo',
  quan_he_dt_tg: 'Phần III: Quan hệ DT & TG',
};

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function QuizSection({
  chapterNumber,
  questions,
}: {
  chapterNumber: ChapterNumber;
  questions: QuizQuestion[];
}) {
  const { getChapterQuizProgress, setQuizAnswer, setQuizSubmitted, resetChapterQuiz } =
    useStudyProgress();

  const quizProgress = getChapterQuizProgress(chapterNumber);
  const [mode, setMode] = useState<QuizMode>('instant');
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);
  const [onlyWrong, setOnlyWrong] = useState(false);

  const orderedQuestions = useMemo(() => {
    if (!shuffledOrder) return questions;
    const byId = new Map(questions.map((q) => [q.id, q]));
    const arranged = shuffledOrder
      .map((id) => byId.get(id))
      .filter((item): item is QuizQuestion => Boolean(item));
    // Dam bao khong sot cau neu bo loc Chuong 6 thay doi
    const missing = questions.filter((q) => !shuffledOrder.includes(q.id));
    return [...arranged, ...missing];
  }, [questions, shuffledOrder]);

  const answeredCount = orderedQuestions.filter(
    (q) => typeof quizProgress.answers[q.id] === 'number',
  ).length;

  const correctCount = orderedQuestions.filter(
    (q) => quizProgress.answers[q.id] === q.correctIndex,
  ).length;

  const wrongCount = orderedQuestions.filter(
    (q) =>
      typeof quizProgress.answers[q.id] === 'number' &&
      quizProgress.answers[q.id] !== q.correctIndex,
  ).length;

  const displayedQuestions = useMemo(() => {
    if (mode === 'exam' && quizProgress.submitted && onlyWrong) {
      return orderedQuestions.filter((q) => quizProgress.answers[q.id] !== q.correctIndex);
    }
    return orderedQuestions;
  }, [mode, quizProgress.submitted, quizProgress.answers, onlyWrong, orderedQuestions]);

  function handleShuffleToggle() {
    if (shuffledOrder) {
      setShuffledOrder(null);
    } else {
      setShuffledOrder(shuffleArray(questions.map((q) => q.id)));
    }
  }

  function handleReset() {
    resetChapterQuiz(chapterNumber);
    setOnlyWrong(false);
  }

  if (questions.length === 0) {
    return (
      <EmptyState
        title="Không có câu trắc nghiệm ở mục đã chọn"
        description="Vui lòng chọn lại mục nội dung khác trong chương để tiếp tục ôn luyện."
      />
    );
  }

  const accuracyPct =
    orderedQuestions.length > 0 ? Math.round((correctCount / orderedQuestions.length) * 100) : 0;

  return (
    <div>
      <div className="workspace-toolbar" aria-label="Điều khiển chế độ làm trắc nghiệm">
        <div className="filter-group" role="group" aria-label="Chế độ ôn trắc nghiệm">
          <button
            type="button"
            className="chip-btn"
            aria-pressed={mode === 'instant'}
            onClick={() => {
              setMode('instant');
              setOnlyWrong(false);
            }}
          >
            Luyện từng câu (xem giải thích ngay)
          </button>
          <button
            type="button"
            className="chip-btn"
            aria-pressed={mode === 'exam'}
            onClick={() => setMode('exam')}
          >
            Kiểm tra chương (chấm sau khi nộp)
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <button type="button" className="btn btn-sm" onClick={handleShuffleToggle}>
            {shuffledOrder ? 'Khôi phục thứ tự gốc' : 'Trộn câu hỏi'}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={answeredCount === 0 && !quizProgress.submitted}
            onClick={handleReset}
          >
            Làm lại chương
          </button>
        </div>
      </div>

      {mode === 'instant' ? (
        <div
          className="home-stats-summary"
          style={{ marginBottom: '1.25rem' }}
          aria-live="polite"
        >
          Tiến độ chương hiện tại: Đã chọn{' '}
          <strong>
            {answeredCount}/{orderedQuestions.length}
          </strong>{' '}
          câu · Đúng <strong>{correctCount}</strong> câu
        </div>
      ) : null}

      {mode === 'exam' && quizProgress.submitted ? (
        <div className="quiz-summary-banner" role="status" aria-live="polite">
          <div>
            <p className="quiz-score-big">
              Kết quả: {correctCount} / {orderedQuestions.length} câu đúng ({accuracyPct}%)
            </p>
            <p style={{ margin: '0.25rem 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Đã trả lời {answeredCount}/{orderedQuestions.length} câu.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {wrongCount > 0 || answeredCount < orderedQuestions.length ? (
              <button
                type="button"
                className="chip-btn"
                aria-pressed={onlyWrong}
                onClick={() => setOnlyWrong((prev) => !prev)}
              >
                {onlyWrong ? 'Hiện toàn bộ câu hỏi' : 'Chỉ xem câu chưa đúng'}
              </button>
            ) : null}
            <button type="button" className="btn btn-primary btn-sm" onClick={handleReset}>
              Làm lại bài kiểm tra
            </button>
          </div>
        </div>
      ) : null}

      {displayedQuestions.length === 0 ? (
        <EmptyState
          title="Bạn đã trả lời đúng tất cả câu hỏi"
          description="Không có câu trả lời sai nào trong lần kiểm tra này."
          actionLabel="Xem lại toàn bộ câu hỏi"
          onAction={() => setOnlyWrong(false)}
        />
      ) : (
        <div className="quiz-list">
          {displayedQuestions.map((q) => {
            const originalIndex = orderedQuestions.findIndex((item) => item.id === q.id);
            const selected = quizProgress.answers[q.id];
            const hasSelected = typeof selected === 'number';
            const showResult =
              (mode === 'instant' && hasSelected) || (mode === 'exam' && quizProgress.submitted);
            const isCorrect = hasSelected && selected === q.correctIndex;
            const isDisabled = mode === 'exam' && quizProgress.submitted;

            return (
              <article key={q.id} className="quiz-card">
                <div className="essay-card-head">
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                    <span className="question-num">Câu {originalIndex + 1}</span>
                    {q.topicGroup ? (
                      <span className="tag">{TOPIC_LABELS[q.topicGroup] ?? q.topicGroup}</span>
                    ) : null}
                    {showResult ? (
                      <span className={`tag ${isCorrect ? 'tag-success' : 'tag-error'}`}>
                        {isCorrect ? 'Đúng' : hasSelected ? 'Chưa đúng' : 'Chưa chọn'}
                      </span>
                    ) : null}
                  </div>
                  <span className="source-cite">{q.sourceNote}</span>
                </div>

                <fieldset className="quiz-fieldset">
                  <legend className="quiz-legend">{q.question}</legend>

                  <div className="quiz-options">
                    {q.options.map((optText, optIdx) => {
                      const chosen = selected === optIdx;
                      const isRightOption = optIdx === q.correctIndex;

                      let stateClass = '';
                      if (showResult) {
                        if (isRightOption) stateClass = ' is-correct';
                        else if (chosen && !isRightOption) stateClass = ' is-wrong';
                      } else if (chosen) {
                        stateClass = ' is-selected';
                      }

                      return (
                        <label key={`${q.id}-opt-${optIdx}`} className={`quiz-option-label${stateClass}`}>
                          <input
                            type="radio"
                            name={`quiz-${q.id}`}
                            className="quiz-option-radio"
                            checked={chosen}
                            disabled={isDisabled}
                            onChange={() => setQuizAnswer(chapterNumber, q.id, optIdx)}
                          />
                          <span className="quiz-option-letter">{OPTION_LETTERS[optIdx]}.</span>
                          <span>{optText}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                {showResult ? (
                  <div
                    className={`quiz-explanation ${isCorrect ? 'is-correct' : 'is-wrong'}`}
                    role="status"
                  >
                    <strong>
                      {isCorrect
                        ? `Chính xác (Đáp án ${OPTION_LETTERS[q.correctIndex]}).`
                        : `Đáp án đúng là ${OPTION_LETTERS[q.correctIndex]}.`}
                    </strong>{' '}
                    <span>{q.explanation}</span>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}

      {mode === 'exam' && !quizProgress.submitted ? (
        <div className="quiz-submit-bar">
          <div>
            <strong>
              Tiến độ làm bài: {answeredCount} / {orderedQuestions.length} câu đã chọn
            </strong>
            {answeredCount === 0 ? (
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Hãy chọn ít nhất 1 đáp án để nộp bài chấm điểm.
              </p>
            ) : null}
          </div>
          <button
            type="button"
            className="btn btn-primary"
            disabled={answeredCount === 0}
            onClick={() => setQuizSubmitted(chapterNumber, true)}
          >
            Nộp bài và chấm điểm
          </button>
        </div>
      ) : null}
    </div>
  );
}
