import { useMemo, useState } from 'react';
import { CaseBrief } from '../../components/CaseBrief';
import { caseQuestionStats } from '../../lib/cases/question-meta';
import { useAllCaseQuestionAttempts } from '../../hooks/useCaseQuestionAttempts';

export function CaseLibrary({ cases, loading, onSelect }) {
  const [firm, setFirm] = useState('all');
  const [type, setType] = useState('all');
  const [preview, setPreview] = useState(null);
  const { byCase } = useAllCaseQuestionAttempts();

  const firms = useMemo(() => ['all', ...new Set(cases.map((c) => c.firm).filter(Boolean))], [cases]);
  const types = useMemo(() => ['all', ...new Set(cases.map((c) => c.type).filter(Boolean))], [cases]);

  const filtered = useMemo(() => {
    return cases.filter((c) => {
      if (firm !== 'all' && c.firm !== firm) return false;
      if (type !== 'all' && c.type !== type) return false;
      return true;
    });
  }, [cases, firm, type]);

  return (
    <div className="case-library-layout">
      <div className="case-library-filters">
        <select className="filter-select" value={firm} onChange={(e) => setFirm(e.target.value)}>
          {firms.map((f) => (
            <option key={f} value={f}>
              {f === 'all' ? 'All firms' : f}
            </option>
          ))}
        </select>
        <select className="filter-select" value={type} onChange={(e) => setType(e.target.value)}>
          {types.map((t) => (
            <option key={t} value={t}>
              {t === 'all' ? 'All types' : t.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
        <span className="pill pill--muted" style={{ margin: 0 }}>
          {filtered.length} case{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="case-library-split">
        <div className="case-library-grid">
          {loading ? (
            <p className="card-body">Loading…</p>
          ) : (
            filtered.map((c) => {
              const st = caseQuestionStats(c.questions ?? []);
              const tried = Object.keys(byCase[c.id] ?? {}).length;
              const pct = st.total ? Math.round((tried / st.total) * 100) : 0;
              return (
                <div
                  key={c.id}
                  className={`case-card ${preview?.id === c.id ? 'case-card--active' : ''}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => setPreview(c)}
                  onDoubleClick={() => onSelect(c)}
                >
                  <div className="case-card-meta">
                    {c.firm} · {c.format_label ?? c.format} · ★{c.difficulty}
                  </div>
                  <strong>{c.title}</strong>
                  <div className="case-card-sub">
                    {(c.type_label ?? c.type)?.replace(/_/g, ' ')} · {st.total} Q
                    {tried > 0 && ` · ${tried}/${st.total} practiced (${pct}%)`}
                  </div>
                  {st.total > 0 && (
                    <div className="case-card-progress">
                      <div
                        className="case-card-progress-fill"
                        style={{ width: `${pct}%` }}
                        aria-hidden
                      />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {preview && (
          <aside className="case-preview-panel">
            <h2 className="module-title" style={{ fontSize: 20 }}>
              {preview.title}
            </h2>
            <CaseBrief caseData={preview} hideSpoilers />
            {(() => {
              const st = caseQuestionStats(preview.questions ?? []);
              const tried = Object.keys(byCase[preview.id] ?? {}).length;
              return st.total > 0 ? (
                <p className="card-body" style={{ marginTop: 12, fontSize: 13 }}>
                  Question practice: {tried} / {st.total} attempted
                </p>
              ) : null;
            })()}
            <button type="button" className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => onSelect(preview)}>
              Practice this case →
            </button>
          </aside>
        )}
      </div>
    </div>
  );
}
