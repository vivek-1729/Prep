import { useEffect, useState } from 'react';
import { TheoryTab } from './features/theory/TheoryTab';
import { PracticeTab } from './features/practice/PracticeTab';
import { FitTab } from './features/fit/FitTab';
import { ProgressDashboard } from './components/ProgressDashboard';

const TABS = [
  { id: 'theory', label: 'Theory', icon: '◈' },
  { id: 'practice', label: 'Practice', icon: '◎' },
  { id: 'fit', label: 'Fit', icon: '◇' },
];

export default function App() {
  const [tab, setTab] = useState('theory');
  const [progressOpen, setProgressOpen] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        if (e.key === 'Escape') {
          setProgressOpen(false);
        }
        return;
      }
      if (e.key === 'Escape') {
        setProgressOpen(false);
        return;
      }
      if (e.key === 't' || e.key === 'T') setTab('theory');
      if (e.key === 'p' || e.key === 'P') setTab('practice');
      if (e.key === 'f' || e.key === 'F') setTab('fit');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="app">
      <nav className="topnav">
        <div className="logo">
          CASE<span>PREP</span>
        </div>
        <div className="tabs">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`tab ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <span style={{ fontSize: 14, opacity: 0.8 }}>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
        <div className="nav-spacer" />
        <div className="nav-actions">
          <div className="progress-wrap">
            <button
              type="button"
              className="progress-btn progress-btn--active"
              aria-label="Progress dashboard"
              aria-expanded={progressOpen}
              onClick={() => setProgressOpen((o) => !o)}
            >
              ◎
            </button>
            <ProgressDashboard open={progressOpen} onClose={() => setProgressOpen(false)} />
          </div>
        </div>
      </nav>

      {tab === 'theory' && <TheoryTab />}
      {tab === 'practice' && <PracticeTab />}
      {tab === 'fit' && <FitTab />}
    </div>
  );
}
