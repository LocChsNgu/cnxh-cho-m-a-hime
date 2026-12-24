import React from 'react';
import { Link } from 'react-router-dom';

export function LoadingState({ label = 'Đang tải nội dung chương...' }: { label?: string }) {
  return (
    <div className="state-panel" role="status" aria-live="polite">
      <p>{label}</p>
      <div className="skeleton-block" style={{ width: '75%', marginInline: 'auto' }} />
      <div className="skeleton-block" style={{ width: '55%', marginInline: 'auto' }} />
      <div className="skeleton-block" style={{ width: '85%', marginInline: 'auto' }} />
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="state-panel">
      <h3>{title}</h3>
      <p>{description}</p>
      {actionLabel && onAction ? (
        <button type="button" className="btn btn-primary" onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export function ErrorState({
  title = 'Không thể tải dữ liệu',
  description = 'Đã xảy ra sự cố khi đọc nội dung ôn tập. Bạn có thể thử tải lại hoặc quay về trang tổng quan.',
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="state-panel" role="alert">
      <h2>{title}</h2>
      <p>{description}</p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        {onRetry ? (
          <button type="button" className="btn btn-primary" onClick={onRetry}>
            Thử tải lại
          </button>
        ) : null}
        <Link to="/" className="btn">
          Về trang tổng quan
        </Link>
      </div>
    </div>
  );
}

interface BoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  BoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorState
          title="Giao diện gặp lỗi ngoài ý muốn"
          description="Trạng thái trang đã được chặn an toàn. Bạn hãy nhấn thử lại hoặc quay về trang chủ."
          onRetry={() => this.setState({ hasError: false })}
        />
      );
    }
    return this.props.children;
  }
}
