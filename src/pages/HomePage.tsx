import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/StateFeedback';
import { CHAPTERS_META, COURSE_INFO } from '../data/chaptersIndex';
import { useStudyProgress } from '../hooks/useStudyProgress';

export function HomePage() {
  const [query, setQuery] = useState('');
  const { progress } = useStudyProgress();

  useEffect(() => {
    document.title = 'CNXHKH | Tổng quan 7 chương ôn luyện';
  }, []);

  const totalEssays = CHAPTERS_META.reduce((sum, ch) => sum + ch.essayCount, 0);
  const totalQuizzes = CHAPTERS_META.reduce((sum, ch) => sum + ch.quizCount, 0);

  const completedEssayCount = useMemo(() => {
    return Object.values(progress.essayDrafts).filter((d) => d.text.trim().length > 0).length;
  }, [progress.essayDrafts]);

  const answeredQuizCount = useMemo(() => {
    return Object.values(progress.quizByChapter).reduce(
      (sum, chProg) => sum + Object.keys(chProg.answers ?? {}).length,
      0,
    );
  }, [progress.quizByChapter]);

  const filteredChapters = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CHAPTERS_META;
    return CHAPTERS_META.filter(
      (ch) =>
        ch.title.toLowerCase().includes(q) ||
        ch.shortTitle.toLowerCase().includes(q) ||
        ch.summary.toLowerCase().includes(q) ||
        `chương ${ch.number}`.includes(q),
    );
  }, [query]);

  return (
    <div>
      <header className="masthead">
        <p className="masthead-kicker">Hệ thống ôn tập theo từng chương</p>
        <h1 className="masthead-title">Môn {COURSE_INFO.fullTitle}</h1>
        <p className="masthead-lead">
          Mỗi chương được tổ chức thành một trang độc lập gồm đề cương bài giảng, bài tập tự luận
          cho phép tự viết và ẩn/hiện đáp án tham khảo, cùng ngân hàng trắc nghiệm có giải thích
          bám sát slide học phần.
        </p>
        <div className="masthead-meta-row">
          <span>{CHAPTERS_META.length} chương học phần</span>
          <span>{totalEssays} câu hỏi tự luận</span>
          <span>{totalQuizzes} câu hỏi trắc nghiệm</span>
        </div>
      </header>

      <section className="assessment-section" aria-labelledby="assessment-heading">
        <h2 id="assessment-heading" className="section-heading">
          Cấu trúc đánh giá học phần (theo slide Chương 1)
        </h2>
        <div className="assessment-grid">
          {COURSE_INFO.assessments.map((item) => (
            <div key={item.label} className="assessment-item">
              <div className="assessment-top">
                <span className="assessment-label">{item.label}</span>
                <span className="assessment-weight">{item.weight}</span>
              </div>
              <p className="assessment-method">{item.method}</p>
              <p className="assessment-scope">Phạm vi: {item.scope}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="syllabus-heading">
        <h2 id="syllabus-heading" className="section-heading">
          Danh mục 7 chương ôn luyện
        </h2>

        <div className="home-toolbar">
          <div className="search-field">
            <label htmlFor="chapter-search" className="field-label">
              Tìm nhanh chương hoặc nội dung trọng tâm
            </label>
            <input
              id="chapter-search"
              type="search"
              className="text-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ví dụ: giai cấp công nhân, dân chủ, tôn giáo, gia đình..."
            />
          </div>

          <div className="home-stats-summary" aria-live="polite">
            Tiến độ cá nhân đã lưu: <strong>{completedEssayCount}/{totalEssays}</strong> bài tự
            luận · <strong>{answeredQuizCount}/{totalQuizzes}</strong> câu trắc nghiệm
          </div>
        </div>

        {filteredChapters.length === 0 ? (
          <EmptyState
            title="Không tìm thấy chương phù hợp"
            description={`Không có chương nào khớp với từ khóa "${query}".`}
            actionLabel="Xóa từ khóa tìm kiếm"
            onAction={() => setQuery('')}
          />
        ) : (
          <ol className="chapter-index-list">
            {filteredChapters.map((ch) => {
              const essayDone = Object.entries(progress.essayDrafts).filter(
                ([id, rec]) => id.startsWith(`c${ch.number}-`) && rec.text.trim().length > 0,
              ).length;
              const quizAnswered = Object.keys(
                progress.quizByChapter[ch.number]?.answers ?? {},
              ).length;

              return (
                <li key={ch.slug} className="chapter-index-item">
                  <div className="chapter-num-display" aria-hidden="true">
                    0{ch.number}
                  </div>

                  <div className="chapter-item-body">
                    <div className="chapter-item-head">
                      <h3 className="chapter-item-title">
                        <Link to={`/${ch.slug}`} className="chapter-item-link">
                          {ch.title}
                        </Link>
                      </h3>
                      <span
                        className={`tag ${
                          ch.examTag === 'midterm_and_final' ? 'tag-exam-midterm' : ''
                        }`}
                      >
                        {ch.examTag === 'midterm_and_final'
                          ? 'Thi giữa kỳ & cuối kỳ'
                          : 'Thi cuối kỳ'}
                      </span>
                    </div>

                    <p className="chapter-item-summary">{ch.summary}</p>

                    <div className="chapter-item-meta">
                      <span>
                        Tự luận: {essayDone}/{ch.essayCount} câu đã viết
                      </span>
                      <span>
                        Trắc nghiệm: {quizAnswered}/{ch.quizCount} câu đã chọn
                      </span>
                    </div>
                  </div>

                  <div className="chapter-item-actions">
                    <Link to={`/${ch.slug}?tab=tu-luan`} className="btn btn-primary btn-sm">
                      Luyện tự luận
                    </Link>
                    <Link to={`/${ch.slug}?tab=trac-nghiem`} className="btn btn-sm">
                      Làm trắc nghiệm
                    </Link>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
