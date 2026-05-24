import { useEffect, useRef } from 'react';
import { useProgress } from '../hooks/useProgress';

function Sparkline({ points }) {
  const max = 100;
  return (
    <div className="sparkline" aria-hidden>
      {points.map((p) => (
        <div
          key={p.date}
          className="sparkline-bar"
          style={{
            height: p.accuracy == null ? '4px' : `${Math.max(8, (p.accuracy / max) * 32)}px`,
            opacity: p.accuracy == null ? 0.2 : 0.4 + (p.accuracy / max) * 0.6,
          }}
          title={p.accuracy == null ? 'No data' : `${p.accuracy}%`}
        />
      ))}
    </div>
  );
}

export function ProgressDashboard({ open, onClose }) {
  const { stats, loading } = useProgress();
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="progress-popover" ref={ref}>
      <div className="progress-popover-header">
        <span className="ai-label">Progress</span>
        <button type="button" className="btn btn-ghost" style={{ padding: '4px 10px', fontSize: 12 }} onClick={onClose}>
          Esc
        </button>
      </div>
      {loading && !stats ? (
        <p className="card-body">Loading…</p>
      ) : !stats ? (
        <p className="card-body">Connect Supabase to sync progress across devices.</p>
      ) : (
        <div className="progress-grid">
          <div className="progress-stat">
            <div className="progress-stat-value">
              {stats.caseQuestion?.questionsAttempted ?? 0}
            </div>
            <div className="progress-stat-label">Case questions practiced</div>
            <div className="progress-stat-sub">
              {stats.caseQuestion?.casesTouched ?? 0} case
              {(stats.caseQuestion?.casesTouched ?? 0) !== 1 ? 's' : ''} touched
            </div>
          </div>
          <div className="progress-stat">
            <div className="progress-stat-value">
              {stats.casesCompleted} / {stats.casesGoal}
            </div>
            <div className="progress-stat-label">Full case interviews</div>
            <div className="progress-stat-sub">
              {stats.casesThisWeek} this week · {stats.casesAllTime} sessions all time
            </div>
          </div>
          <div className="progress-stat">
            <div className="progress-stat-value">
              {stats.frameworksLearned} / {stats.frameworksTotal}
            </div>
            <div className="progress-stat-label">Frameworks learned</div>
          </div>
          <div className="progress-stat">
            <div className="progress-stat-label">Math accuracy (7d)</div>
            <Sparkline points={stats.mathSparkline} />
          </div>
          <div className="progress-stat">
            <div className="progress-stat-label">Fit responses</div>
            <ul className="progress-firm-list">
              {Object.keys(stats.fitByFirm).length === 0 ? (
                <li className="progress-stat-sub">None yet</li>
              ) : (
                Object.entries(stats.fitByFirm).map(([firm, n]) => (
                  <li key={firm}>
                    {firm}: {n}
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
