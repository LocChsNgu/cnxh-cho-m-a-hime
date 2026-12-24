import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChapterOutline } from '../components/ChapterOutline';
import { EssaySection } from '../components/EssaySection';
import { QuizSection } from '../components/QuizSection';
import { ErrorState, LoadingState } from '../components/StateFeedback';
import { CHAPTER_6_TOPICS, getChapterMeta, loadChapterContent } from '../data/chaptersIndex';
import type {
  Chapter6Topic,
  ChapterContent,
  ChapterNumber,
  StudyModeTab,
} from '../types/curriculum';

type TopicFilter = 'all' | Chapter6Topic;

export function ChapterPage({ chapterNumber }: { chapterNumber: ChapterNumber }) {
  const meta = getChapterMeta(chapterNumber);
  const [searchParams, setSearchParams] = useSearchParams();
  const [content, setContent] = useState<ChapterContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [topicFilter, setTopicFilter] = useState<TopicFilter>('all');

  const activeTab: StudyModeTab =
    searchParams.get('tab') === 'trac-nghiem' ? 'trac-nghiem' : 'tu-luan';

  const fetchContent = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await loadChapterContent(chapterNumber);
      setContent(data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [chapterNumber]);

  useEffect(() => {
    setTopicFilter('all');
    void fetchContent();
  }, [fetchContent]);

  useEffect(() => {
    document.title = `Chương ${meta.number}: ${meta.shortTitle} | CNXHKH`;
  }, [meta.number, meta.shortTitle]);

  function handleTabChange(nextTab: StudyModeTab) {
    setSearchParams({ tab: nextTab });
  }

  const filteredOutline = useMemo(() => {
    if (!content) return [];
    if (chapterNumber !== 6 || topicFilter === 'all') return content.outline;
    return content.outline.filter((sec) => sec.topicGroup === topicFilter);
  }, [content, chapterNumber, topicFilter]);

  const filteredEssays = useMemo(() => {
    if (!content) return [];
    if (chapterNumber !== 6 || topicFilter === 'all') return content.essays;
    return content.essays.filter((q) => q.topicGroup === topicFilter);
  }, [content, chapterNumber, topicFilter]);

  const filteredQuizzes = useMemo(() => {
    if (!content) return [];
    if (chapterNumber !== 6 || topicFilter === 'all') return content.quizzes;
    return content.quizzes.filter((q) => q.topicGroup === topicFilter);
  }, [content, chapterNumber, topicFilter]);

  const prevChapter = chapterNumber > 1 ? getChapterMeta((chapterNumber - 1) as ChapterNumber) : null;
  const nextChapter = chapterNumber < 7 ? getChapterMeta((chapterNumber + 1) as ChapterNumber) : null;

  return (
    <div>
      <header className="masthead">
        <p className="masthead-kicker">
          Chương 0{meta.number} / 07 ·{' '}
          {meta.examTag === 'midterm_and_final'
            ? 'Phạm vi Giữa kỳ & Cuối kỳ'
            : 'Phạm vi Cuối kỳ'}
        </p>
        <h1 className="masthead-title">{meta.title}</h1>
        <p className="masthead-lead">{meta.summary}</p>
        <div className="masthead-meta-row">
          <span>{meta.essayCount} câu Tự luận có đáp án tham khảo</span>
          <span>{meta.quizCount} câu Trắc nghiệm kèm giải thích</span>
        </div>
      </header>

      {loading ? <LoadingState label={`Đang tải nội dung Chương ${chapterNumber}...`} /> : null}

      {!loading && error ? (
        <ErrorState
          title={`Không thể tải dữ liệu Chương ${chapterNumber}`}
          onRetry={() => void fetchContent()}
        />
      ) : null}

      {!loading && !error && content ? (
        <>
          {chapterNumber === 6 ? (
            <div className="topic-filter-bar" role="group" aria-label="Phân mục nội dung Chương 6">
              {CHAPTER_6_TOPICS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="chip-btn"
                  aria-pressed={topicFilter === t.id}
                  onClick={() => setTopicFilter(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          ) : null}

          <ChapterOutline
            key={`outline-${chapterNumber}`}
            sections={filteredOutline}
            slideFiles={meta.slideSourceFiles}
          />

          <div className="mode-tabs" role="tablist" aria-label="Hình thức ôn luyện">
            <button
              id={`tab-essay-${chapterNumber}`}
              type="button"
              role="tab"
              className="mode-tab"
              aria-selected={activeTab === 'tu-luan'}
              aria-controls={`panel-essay-${chapterNumber}`}
              onClick={() => handleTabChange('tu-luan')}
            >
              Tự luận ({filteredEssays.length})
            </button>
            <button
              id={`tab-quiz-${chapterNumber}`}
              type="button"
              role="tab"
              className="mode-tab"
              aria-selected={activeTab === 'trac-nghiem'}
              aria-controls={`panel-quiz-${chapterNumber}`}
              onClick={() => handleTabChange('trac-nghiem')}
            >
              Trắc nghiệm ({filteredQuizzes.length})
            </button>
          </div>

          {activeTab === 'tu-luan' ? (
            <section
              id={`panel-essay-${chapterNumber}`}
              role="tabpanel"
              aria-labelledby={`tab-essay-${chapterNumber}`}
            >
              <h2 className="sr-only">Phần luyện tập tự luận Chương {chapterNumber}</h2>
              <EssaySection key={`essay-${chapterNumber}`} questions={filteredEssays} />
            </section>
          ) : (
            <section
              id={`panel-quiz-${chapterNumber}`}
              role="tabpanel"
              aria-labelledby={`tab-quiz-${chapterNumber}`}
            >
              <h2 className="sr-only">Phần luyện tập trắc nghiệm Chương {chapterNumber}</h2>
              <QuizSection
                key={`quiz-${chapterNumber}`}
                chapterNumber={chapterNumber}
                questions={filteredQuizzes}
              />
            </section>
          )}
        </>
      ) : null}

      <nav className="chapter-pager" aria-label="Điều hướng giữa các chương">
        <div>
          {prevChapter ? (
            <Link to={`/${prevChapter.slug}`} className="btn">
              Chương trước: Chương {prevChapter.number}
            </Link>
          ) : (
            <Link to="/" className="btn">
              Về tổng quan học phần
            </Link>
          )}
        </div>
        <div>
          {nextChapter ? (
            <Link to={`/${nextChapter.slug}`} className="btn btn-primary">
              Chương tiếp theo: Chương {nextChapter.number}
            </Link>
          ) : (
            <Link to="/" className="btn btn-primary">
              Hoàn tất lộ trình: Về trang chủ
            </Link>
          )}
        </div>
      </nav>
    </div>
  );
}
