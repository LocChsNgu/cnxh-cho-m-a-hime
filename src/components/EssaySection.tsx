import { useMemo, useState } from 'react';
import { useStudyProgress } from '../hooks/useStudyProgress';
import type { EssayQuestion, EssayReviewStatus } from '../types/curriculum';
import { EmptyState } from './StateFeedback';

type EssayFilter = 'all' | 'unanswered' | 'needs_review' | 'mastered';

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

const TOPIC_LABELS: Record<string, string> = {
  dan_toc: 'Phần I: Dân tộc',
  ton_giao: 'Phần II: Tôn giáo',
  quan_he_dt_tg: 'Phần III: Quan hệ DT & TG',
};

export function EssaySection({ questions }: { questions: EssayQuestion[] }) {
  const { progress, updateEssayText, setEssayStatus, clearEssayDraft } = useStudyProgress();
  const [filter, setFilter] = useState<EssayFilter>('all');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [hintOpenIds, setHintOpenIds] = useState<Record<string, boolean>>({});
  const [confirmClearId, setConfirmClearId] = useState<string | null>(null);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      const draft = progress.essayDrafts[q.id];
      const hasText = Boolean(draft && draft.text.trim().length > 0);
      if (filter === 'unanswered') return !hasText;
      if (filter === 'needs_review') return draft?.status === 'needs_review';
      if (filter === 'mastered') return draft?.status === 'mastered';
      return true;
    });
  }, [questions, progress.essayDrafts, filter]);

  const allVisibleRevealed =
    filteredQuestions.length > 0 && filteredQuestions.every((q) => Boolean(revealedIds[q.id]));

  function toggleRevealOne(id: string) {
    setRevealedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }

  function toggleRevealAll() {
    const targetState = !allVisibleRevealed;
    setRevealedIds((prev) => {
      const next = { ...prev };
      for (const q of filteredQuestions) {
        next[q.id] = targetState;
      }
      return next;
    });
  }

  function toggleHint(id: string) {
    setHintOpenIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }

  function handleRate(questionId: string, nextStatus: EssayReviewStatus) {
    const current = progress.essayDrafts[questionId]?.status;
    setEssayStatus(questionId, current === nextStatus ? undefined : nextStatus);
  }

  if (questions.length === 0) {
    return (
      <EmptyState
        title="Không có câu tự luận ở mục đã chọn"
        description="Hãy chọn lại mục nội dung khác trong chương để tiếp tục luyện tập."
      />
    );
  }

  return (
    <div>
      <div className="workspace-toolbar" aria-label="Bộ lọc và điều khiển phần tự luận">
        <div className="filter-group" role="group" aria-label="Lọc theo trạng thái bài làm">
          <button
            type="button"
            className="chip-btn"
            aria-pressed={filter === 'all'}
            onClick={() => setFilter('all')}
          >
            Tất cả ({questions.length})
          </button>
          <button
            type="button"
            className="chip-btn"
            aria-pressed={filter === 'unanswered'}
            onClick={() => setFilter('unanswered')}
          >
            Chưa viết
          </button>
          <button
            type="button"
            className="chip-btn"
            aria-pressed={filter === 'needs_review'}
            onClick={() => setFilter('needs_review')}
          >
            Cần ôn lại
          </button>
          <button
            type="button"
            className="chip-btn"
            aria-pressed={filter === 'mastered'}
            onClick={() => setFilter('mastered')}
          >
            Đã nắm
          </button>
        </div>

        <button
          type="button"
          className="btn btn-sm"
          onClick={toggleRevealAll}
          disabled={filteredQuestions.length === 0}
        >
          {allVisibleRevealed ? 'Ẩn tất cả đáp án tham khảo' : 'Hiện tất cả đáp án tham khảo'}
        </button>
      </div>

      {filteredQuestions.length === 0 ? (
        <EmptyState
          title="Chưa có câu hỏi nào khớp bộ lọc này"
          description="Bạn có thể chuyển sang chế độ xem tất cả câu tự luận của chương."
          actionLabel="Xem tất cả câu tự luận"
          onAction={() => setFilter('all')}
        />
      ) : (
        <div className="essay-list">
          {filteredQuestions.map((q, index) => {
            const draft = progress.essayDrafts[q.id];
            const draftText = draft?.text ?? '';
            const words = countWords(draftText);
            const hasDraft = draftText.trim().length > 0;
            const isRevealed = Boolean(revealedIds[q.id]);
            const isHintOpen = Boolean(hintOpenIds[q.id]);
            const textareaId = `essay-input-${q.id}`;
            const answerPanelId = `essay-answer-${q.id}`;
            const hintPanelId = `essay-hint-${q.id}`;

            return (
              <article key={q.id} className="essay-card">
                <div className="essay-card-head">
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                    <span className="question-num">Câu tự luận {index + 1}</span>
                    {q.topicGroup ? (
                      <span className="tag">{TOPIC_LABELS[q.topicGroup] ?? q.topicGroup}</span>
                    ) : null}
                    {draft?.status === 'mastered' ? (
                      <span className="tag tag-success">Đã nắm vững</span>
                    ) : null}
                    {draft?.status === 'needs_review' ? (
                      <span className="tag tag-warning">Cần ôn lại</span>
                    ) : null}
                  </div>
                  <span className="source-cite">{q.sourceNote}</span>
                </div>

                <h3 className="essay-prompt">{q.prompt}</h3>

                {q.quickHints.length > 0 ? (
                  <div style={{ marginBottom: '0.875rem' }}>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      aria-expanded={isHintOpen}
                      aria-controls={hintPanelId}
                      onClick={() => toggleHint(q.id)}
                    >
                      {isHintOpen ? 'Ẩn gợi ý dàn ý' : 'Xem gợi ý dàn ý nhanh'}
                    </button>

                    {isHintOpen ? (
                      <div id={hintPanelId} className="hint-box" style={{ marginTop: '0.625rem' }}>
                        <strong>Gợi ý các bước triển khai:</strong>
                        <ul>
                          {q.quickHints.map((hint, hIdx) => (
                            <li key={`${q.id}-h-${hIdx}`}>{hint}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                <div className="essay-input-group">
                  <label htmlFor={textareaId} className="field-label">
                    Bài làm tự luận của bạn
                  </label>
                  <textarea
                    id={textareaId}
                    className="essay-textarea"
                    value={draftText}
                    onChange={(e) => updateEssayText(q.id, e.target.value)}
                    placeholder="Nhập dàn ý hoặc bài viết tự luận của bạn tại đây trước khi mở đáp án tham khảo để đối chiếu..."
                  />
                  <div className="essay-input-meta">
                    <span>Số từ hiện tại: {words} từ</span>
                    <span>
                      {hasDraft
                        ? 'Đã tự động lưu nháp trên trình duyệt'
                        : 'Chưa nhập nội dung'}
                    </span>
                  </div>
                </div>

                <div className="essay-actions">
                  <div className="essay-actions-left">
                    <button
                      type="button"
                      className="btn btn-primary"
                      aria-expanded={isRevealed}
                      aria-controls={answerPanelId}
                      onClick={() => toggleRevealOne(q.id)}
                    >
                      {isRevealed ? 'Ẩn đáp án tham khảo' : 'Hiện đáp án tham khảo'}
                    </button>
                  </div>

                  <div className="essay-actions-right">
                    {confirmClearId === q.id ? (
                      <>
                        <button
                          type="button"
                          className="btn btn-sm"
                          style={{
                            borderColor: 'var(--status-error-border)',
                            color: 'var(--status-error-text)',
                          }}
                          onClick={() => {
                            clearEssayDraft(q.id);
                            setConfirmClearId(null);
                          }}
                        >
                          Xác nhận xóa bài viết
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => setConfirmClearId(null)}
                        >
                          Hủy
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        disabled={!hasDraft}
                        onClick={() => setConfirmClearId(q.id)}
                      >
                        Xóa bài viết
                      </button>
                    )}
                  </div>
                </div>

                {isRevealed ? (
                  <section
                    id={answerPanelId}
                    className="reference-answer"
                    aria-label={`Đáp án tham khảo cho câu ${index + 1}`}
                  >
                    <h4 className="reference-title">Đáp án tham khảo</h4>

                    <div className="rubric-block">
                      <p className="rubric-heading">Các ý chính cần đạt</p>
                      <ul className="rubric-list">
                        {q.keyPoints.map((kp, kIdx) => (
                          <li key={`${q.id}-kp-${kIdx}`}>{kp}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="reference-paragraphs">
                      <p className="rubric-heading" style={{ marginBottom: '0.5rem' }}>
                        Nội dung triển khai tham khảo
                      </p>
                      {q.referenceAnswer.map((para, pIdx) => (
                        <p key={`${q.id}-p-${pIdx}`}>{para}</p>
                      ))}
                    </div>

                    <div className="self-assess-row">
                      <span style={{ fontWeight: 600 }}>Tự đánh giá sau đối chiếu:</span>
                      <button
                        type="button"
                        className="chip-btn"
                        aria-pressed={draft?.status === 'mastered'}
                        onClick={() => handleRate(q.id, 'mastered')}
                      >
                        Đã nắm vững
                      </button>
                      <button
                        type="button"
                        className="chip-btn"
                        aria-pressed={draft?.status === 'needs_review'}
                        onClick={() => handleRate(q.id, 'needs_review')}
                      >
                        Cần ôn lại
                      </button>
                    </div>
                  </section>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
