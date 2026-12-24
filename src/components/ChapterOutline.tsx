import { useId, useState } from 'react';
import type { OutlineSection } from '../types/curriculum';

export function ChapterOutline({
  sections,
  slideFiles,
}: {
  sections: OutlineSection[];
  slideFiles: string[];
}) {
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();

  return (
    <section className="outline-box" aria-label="Đề cương tóm tắt theo slide">
      <button
        type="button"
        className="outline-toggle"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => setExpanded((prev) => !prev)}
      >
        <span>Đề cương kiến thức chương theo slide ({sections.length} mục lớn)</span>
        <span style={{ color: 'var(--accent-text)', fontSize: '0.875rem' }}>
          {expanded ? 'Thu gọn' : 'Mở xem đề cương'}
        </span>
      </button>

      {expanded ? (
        <div id={panelId} className="outline-body">
          <p style={{ margin: '0.75rem 0 0', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
            Tài liệu gốc: {slideFiles.join(' · ')}
          </p>
          {sections.map((sec) => (
            <div key={sec.id} className="outline-section-block">
              <h3 className="outline-section-title">
                <span>{sec.title}</span>
                {sec.isSelfStudy ? <span className="tag">Tự nghiên cứu (TNC)</span> : null}
              </h3>
              <ul className="outline-sublist">
                {sec.subPoints.map((pt, idx) => (
                  <li key={`${sec.id}-pt-${idx}`}>{pt}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
