import { useState, useMemo } from 'react';
import { FIT_DATA, FIT_FIRMS } from '@content/fit/index.js';
import { streamChat } from '../../lib/ai';
import { saveFitResponse } from '../../lib/db';
import { useProgress } from '../../hooks/useProgress';
import { ModuleHeader } from '../../components/ModuleHeader';
import { LoadingDot } from '../../components/LoadingDot';

function questionsForFirm(firm, pillarId) {
  const data = FIT_DATA[firm];
  if (data.pillars) {
    const pillar = data.pillars.find((p) => p.id === pillarId) ?? data.pillars[0];
    return { pillar, questions: pillar.questions };
  }
  return { pillar: null, questions: data.flat };
}

export function FitTab() {
  const { refresh } = useProgress();
  const [firm, setFirm] = useState('McKinsey');
  const mckPillars = FIT_DATA.McKinsey.pillars;
  const [pillarId, setPillarId] = useState(mckPillars[0].id);
  const [activeQ, setActiveQ] = useState(null);
  const [draft, setDraft] = useState('');
  const [aiText, setAiText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const { pillar, questions } = useMemo(
    () => questionsForFirm(firm, pillarId),
    [firm, pillarId]
  );

  const selectFirm = (f) => {
    setFirm(f);
    setActiveQ(null);
    setDraft('');
    setAiText('');
    setError(null);
    if (FIT_DATA[f].pillars) setPillarId(FIT_DATA[f].pillars[0].id);
  };

  const selectQ = (q) => {
    if (!q.text) return;
    setActiveQ(q);
    setDraft('');
    setAiText('');
    setError(null);
  };

  const getFeedback = async () => {
    if (!draft.trim() || !activeQ?.text) return;
    setLoading(true);
    setAiText('');
    setError(null);
    let feedback = '';
    try {
      await streamChat(
        {
          prompt: `Firm: ${firm}\n${pillar ? `PEI pillar: ${pillar.label}\n` : ''}Question: "${activeQ.text}"\n\nResponse:\n${draft}\n\nEvaluate STAR structure, specificity, quantified impact, and ${firm} cultural fit. Be direct.`,
          system:
            'You are an MBB recruiting coach with deep knowledge of each firm culture. Give actionable fit interview feedback.',
        },
        (chunk) => {
          feedback += chunk;
          setAiText((p) => p + chunk);
        }
      );
      await saveFitResponse({
        firm,
        question: activeQ.text,
        responseText: draft,
        aiFeedback: feedback,
      });
      refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const filledCount = questions.filter((q) => q.text).length;

  return (
    <main className="main main--full">
      <ModuleHeader
        tag="Fit & Story"
        title="Firm Question Banks"
        subtitle="Practice by firm. Add question text in content/fit to fill slots."
      />
      <div className="firm-chips">
        {FIT_FIRMS.map((f) => (
          <button key={f} type="button" className={`firm-chip ${firm === f ? 'active' : ''}`} onClick={() => selectFirm(f)}>
            {f}
          </button>
        ))}
      </div>
      {pillar && (
        <div className="pillar-tabs">
          {FIT_DATA.McKinsey.pillars.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`pillar-tab ${pillarId === p.id ? 'active' : ''}`}
              onClick={() => {
                setPillarId(p.id);
                setActiveQ(null);
                setDraft('');
                setAiText('');
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}
      <p className="pill pill--muted" style={{ marginTop: 0 }}>
        {filledCount} / {questions.length} with text
      </p>
      <div className="fit-grid">
        <div>
          <div className="sidebar-label" style={{ marginBottom: 10 }}>
            Questions
          </div>
          {questions.map((q) => (
            <div
              key={q.id}
              className={`q-item ${!q.text ? 'q-item--empty' : ''} ${activeQ?.id === q.id ? 'active' : ''}`}
              onClick={() => selectQ(q)}
            >
              {q.text ?? `Slot ${q.id} — add in content/fit`}
            </div>
          ))}
        </div>
        <div>
          {!activeQ?.text ? (
            <div className="card" style={{ textAlign: 'center', padding: 40 }}>
              <p style={{ color: 'var(--muted)', fontSize: 14 }}>
                {activeQ ? 'This slot has no question text yet.' : 'Select a filled question to draft your response'}
              </p>
            </div>
          ) : (
            <div className="ai-box">
              <div className="ai-header">
                <span className="loading-dot" />
                <span className="ai-label">Your response</span>
              </div>
              <div className="ai-body">
                <p className="ai-prompt" style={{ color: 'var(--accent)', fontSize: 13 }}>
                  {activeQ.text}
                </p>
                <textarea
                  className="ai-textarea"
                  placeholder="Draft using STAR — Situation, Task, Action, Result…"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  style={{ minHeight: 160 }}
                />
                <div className="btn-row">
                  <button type="button" className="btn btn-primary" onClick={getFeedback} disabled={loading || !draft.trim()}>
                    {loading ? <LoadingDot /> : 'Get feedback'}
                  </button>
                </div>
                {error && <p style={{ color: 'var(--wrong)', marginTop: 12 }}>{error}</p>}
                {(aiText || loading) && (
                  <div className="ai-response">
                    <div className="ai-response-label">Coach feedback</div>
                    <div className="ai-response-text">
                      {aiText}
                      {loading && !aiText && <LoadingDot />}
                      {loading && aiText && <span className="streaming-cursor" />}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
