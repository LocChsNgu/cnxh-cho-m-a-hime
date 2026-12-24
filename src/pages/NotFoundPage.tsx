import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CHAPTERS_META } from '../data/chaptersIndex';

export function NotFoundPage() {
  useEffect(() => {
    document.title = 'Không tìm thấy trang | CNXHKH';
  }, []);

  return (
    <div className="state-panel">
      <h1>Không tìm thấy đường dẫn này</h1>
      <p>
        Đường dẫn bạn truy cập không thuộc 7 chương của môn Chủ nghĩa xã hội khoa học. Bạn có thể
        quay về trang tổng quan hoặc chọn trực tiếp một chương bên dưới.
      </p>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '0.6rem',
          marginTop: '1.25rem',
        }}
      >
        <Link to="/" className="btn btn-primary">
          Về trang tổng quan
        </Link>
        {CHAPTERS_META.map((ch) => (
          <Link key={ch.slug} to={`/${ch.slug}`} className="btn btn-sm">
            Chương {ch.number}
          </Link>
        ))}
      </div>
    </div>
  );
}
