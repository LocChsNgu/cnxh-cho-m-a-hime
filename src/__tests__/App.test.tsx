import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '../App';
import { StudyProgressProvider } from '../hooks/useStudyProgress';

function renderAtRoute(initialEntry: string) {
  return render(
    <StudyProgressProvider>
      <MemoryRouter
        initialEntries={[initialEntry]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <AppRoutes />
      </MemoryRouter>
    </StudyProgressProvider>,
  );
}

describe('CNXHKH Study App routing and core features', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.setAttribute('data-theme', 'light');
  });

  it('renders HomePage with all 7 chapter routes and search empty state recovery', async () => {
    const user = userEvent.setup();
    renderAtRoute('/');

    expect(screen.getByRole('heading', { level: 1, name: /Chủ nghĩa xã hội khoa học/i })).toBeInTheDocument();

    for (let n = 1; n <= 7; n += 1) {
      const links = screen.getAllByRole('link', { name: new RegExp(`Chương ${n}:`, 'i') });
      expect(links.length).toBeGreaterThanOrEqual(1);
    }

    const searchInput = screen.getByLabelText(/Tìm nhanh chương hoặc nội dung trọng tâm/i);
    await user.type(searchInput, 'tu-khoa-khong-ton-tai');
    expect(screen.getByText(/Không tìm thấy chương phù hợp/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Xóa từ khóa tìm kiếm/i }));
    expect(screen.getAllByRole('link', { name: /Chương 7:/i }).length).toBeGreaterThanOrEqual(1);
  });

  it('supports dedicated chapter routes, essay typing, show/hide reference answers, and self-rating', async () => {
    const user = userEvent.setup();
    renderAtRoute('/chuong-2');

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: /Chương 2: Sứ mệnh lịch sử của giai cấp công nhân/i }),
      ).toBeInTheDocument();
    });

    const essayInputs = await screen.findAllByLabelText(/Bài làm tự luận của bạn/i);
    expect(essayInputs).toHaveLength(8);

    await user.type(essayInputs[0], 'Giai cấp công nhân là sản phẩm của nền đại công nghiệp.');
    expect(screen.getAllByText(/Số từ hiện tại: 12 từ/i).length).toBeGreaterThanOrEqual(1);

    expect(screen.queryByText(/Các ý chính cần đạt/i)).not.toBeInTheDocument();

    const revealButtons = screen.getAllByRole('button', { name: /^Hiện đáp án tham khảo$/i });
    await user.click(revealButtons[0]);

    expect(screen.getByText(/Các ý chính cần đạt/i)).toBeInTheDocument();
    expect(screen.getByText(/Nội dung triển khai tham khảo/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Đã nắm vững$/i }));
    expect(screen.getByText('Đã nắm vững', { selector: 'span' })).toBeInTheDocument();

    const hideBtn = screen.getByRole('button', { name: /^Ẩn đáp án tham khảo$/i });
    await user.click(hideBtn);
    expect(screen.queryByText(/Các ý chính cần đạt/i)).not.toBeInTheDocument();
  });

  it('supports Quiz instant feedback and exam mode scoring', async () => {
    const user = userEvent.setup();
    renderAtRoute('/chuong-1?tab=trac-nghiem');

    await waitFor(() => {
      expect(screen.getByRole('tab', { name: /Trắc nghiệm \(24\)/i })).toHaveAttribute(
        'aria-selected',
        'true',
      );
    });

    // Instant mode: choose option B on question 1 (correct answer)
    const radios = screen.getAllByRole('radio');
    await user.click(radios[1]);
    expect(screen.getByText(/Chính xác \(Đáp án B\)\./i)).toBeInTheDocument();

    // Switch to exam mode and submit
    await user.click(screen.getByRole('button', { name: /Kiểm tra chương \(chấm sau khi nộp\)/i }));
    const submitBtn = screen.getByRole('button', { name: /Nộp bài và chấm điểm/i });
    expect(submitBtn).toBeEnabled();
    await user.click(submitBtn);

    expect(screen.getByText(/Kết quả: 1 \/ 24 câu đúng/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Làm lại bài kiểm tra/i }));
    expect(screen.queryByText(/Kết quả:/i)).not.toBeInTheDocument();
  });

  it('supports Chapter 6 sub-topic filtering between Dân tộc and Tôn giáo', async () => {
    const user = userEvent.setup();
    renderAtRoute('/chuong-6');

    const danTocBtn = await screen.findByRole('button', { name: /Phần I: Dân tộc/i });
    await user.click(danTocBtn);
    expect(screen.getByRole('tab', { name: /Tự luận \(3\)/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Trắc nghiệm \(10\)/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Phần II: Tôn giáo/i }));
    expect(screen.getByRole('tab', { name: /Tự luận \(3\)/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Trắc nghiệm \(10\)/i })).toBeInTheDocument();
  });

  it('renders dedicated routes for chapters 3, 4, 5, and 7', async () => {
    const cases: Array<[string, RegExp]> = [
      ['/chuong-3', /Chương 3: Chủ nghĩa xã hội và thời kỳ quá độ/i],
      ['/chuong-4', /Chương 4: Dân chủ xã hội chủ nghĩa/i],
      ['/chuong-5', /Chương 5: Cơ cấu xã hội - giai cấp/i],
      ['/chuong-7', /Chương 7: Vấn đề gia đình/i],
    ];

    for (const [route, headingRegex] of cases) {
      const { unmount } = renderAtRoute(route);
      expect(
        await screen.findByRole('heading', { level: 1, name: headingRegex }),
      ).toBeInTheDocument();
      expect(await screen.findByRole('tab', { name: /Tự luận \(8\)/i })).toBeInTheDocument();
      unmount();
    }
  });

  it('toggles Light/Dark theme and renders 404 recovery on invalid routes', async () => {
    const user = userEvent.setup();
    renderAtRoute('/chuong-99');

    expect(screen.getByRole('heading', { level: 1, name: /Không tìm thấy đường dẫn này/i })).toBeInTheDocument();

    const themeButtons = screen.getAllByRole('button', { name: /Chuyển sang giao diện tối/i });
    await user.click(themeButtons[0]);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });
});
