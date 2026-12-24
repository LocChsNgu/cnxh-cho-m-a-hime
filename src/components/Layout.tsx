import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { CHAPTERS_META, COURSE_INFO } from '../data/chaptersIndex';
import { useStudyProgress } from '../hooks/useStudyProgress';
import { useTheme } from '../hooks/useTheme';
import { AppErrorBoundary } from './StateFeedback';

function ThemeSwitchButton({
  theme,
  onToggle,
}: {
  theme: 'light' | 'dark';
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={onToggle}
      aria-pressed={theme === 'dark'}
      aria-label={
        theme === 'light' ? 'Chuyển sang giao diện tối' : 'Chuyển sang giao diện sáng'
      }
    >
      <span aria-hidden="true">{theme === 'light' ? 'Tối' : 'Sáng'}</span>
      <span className="sr-only">
        {theme === 'light' ? 'Chuyển sang chế độ tối' : 'Chuyển sang chế độ sáng'}
      </span>
    </button>
  );
}

export function Layout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { progress } = useStudyProgress();
  const location = useLocation();
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setDrawerOpen(false);
    if (typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0);
    }
  }, [location.pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        menuBtnRef.current?.focus();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Chuyển tới nội dung chính
      </a>

      <div
        className={`drawer-backdrop${drawerOpen ? ' is-open' : ''}`}
        aria-hidden="true"
        onClick={() => setDrawerOpen(false)}
      />

      <aside
        id="chapter-sidebar"
        className={`sidebar${drawerOpen ? ' is-open' : ''}`}
        aria-label="Thanh bên điều hướng môn học"
      >
        <div className="sidebar-brand">
          <Link to="/" className="brand-wordmark">
            {COURSE_INFO.codeLabel}
          </Link>
          <p className="brand-subtitle">Ôn tập {COURSE_INFO.fullTitle}</p>
        </div>

        <nav className="sidebar-nav" aria-label="Điều hướng chương">
          <ul className="nav-list">
            <li>
              <NavLink to="/" end className="nav-link">
                <span className="nav-index" aria-hidden="true">
                  00
                </span>
                <span className="nav-label-wrap">
                  <span className="nav-chapter-title">Tổng quan 7 chương</span>
                </span>
              </NavLink>
            </li>
          </ul>

          <p className="nav-section-label">Mục lục theo chương</p>
          <ul className="nav-list">
            {CHAPTERS_META.map((ch) => {
              const essayDoneCount = Object.entries(progress.essayDrafts).filter(
                ([id, rec]) => id.startsWith(`c${ch.number}-`) && rec.text.trim().length > 0,
              ).length;
              const quizAnsweredCount = Object.keys(
                progress.quizByChapter[ch.number]?.answers ?? {},
              ).length;

              return (
                <li key={ch.slug}>
                  <NavLink to={`/${ch.slug}`} className="nav-link">
                    <span className="nav-index" aria-hidden="true">
                      0{ch.number}
                    </span>
                    <span className="nav-label-wrap">
                      <span className="nav-chapter-title">
                        Chương {ch.number}: {ch.shortTitle}
                      </span>
                      <span className="nav-progress-note">
                        {essayDoneCount}/{ch.essayCount} tự luận · {quizAnsweredCount}/{ch.quizCount} TN
                      </span>
                    </span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
            Chế độ hiển thị
          </span>
          <ThemeSwitchButton theme={theme} onToggle={toggleTheme} />
        </div>
      </aside>

      <div className="app-main-wrap">
        <header className="mobile-header">
          <div className="mobile-header-left">
            <button
              ref={menuBtnRef}
              type="button"
              className="mobile-menu-btn"
              aria-expanded={drawerOpen}
              aria-controls="chapter-sidebar"
              onClick={() => setDrawerOpen((prev) => !prev)}
            >
              {drawerOpen ? 'Đóng' : 'Mục lục'}
            </button>
            <Link to="/" className="brand-wordmark" style={{ fontSize: '1.2rem' }}>
              {COURSE_INFO.codeLabel}
            </Link>
          </div>
          <ThemeSwitchButton theme={theme} onToggle={toggleTheme} />
        </header>

        <main id="main-content" className="app-main" tabIndex={-1}>
          <AppErrorBoundary>
            <Outlet />
          </AppErrorBoundary>
        </main>

        <footer className="app-footer">
          <div className="app-footer-inner">
            <span>Nguồn nội dung: Slide bài giảng Chương 1 đến Chương 7 môn CNXHKH.</span>
            <span>Giáo trình tham chiếu: Bộ GD&amp;ĐT (2021), Nxb. Chính trị quốc gia.</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
