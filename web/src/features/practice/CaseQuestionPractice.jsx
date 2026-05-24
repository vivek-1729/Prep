import { useMemo, useState } from 'react';
import { fetchGivenData, fetchSolutionReveal, streamCaseCoach } from '../../lib/case-coach';
import { formatCaseMeta } from '../../lib/cases/interview';
import {
  caseQuestionStats,
  gradingMode,
  hasGivenData,
  hasOfficialSolution,
  questionBadges,
} from '../../lib/cases/question-meta';
import { hasAttempted } from '../../lib/cases/question-attempts';
import { useCaseQuestionAttempts } from '../../hooks/useCaseQuestionAttempts';
import { useProgress } from '../../hooks/useProgress';
import { LoadingDot } from '../../components/LoadingDot';
import { Collapsible } from '../../components/Collapsible';

function QuestionListItem({ q, attempts, active, onClick }) {
  const attempted = hasAttempted(null, q.number, attempts);
  const badges = questionBadges(q);

  return (
    <button
      type="button"
      className={`case-question-list-item ${active ? 'case-question-list-item--active' : ''}`}
      onClick={onClick}
    >
      <div className="case-question-list-item-top">
        <span className="question-preview-num">Q{q.number}</span>
        {attempted && <span className="case-question-done">✓ tried</span>}
      </div>
      <div className="case-question-badges">
        {badges.map((b) => (
          <span key={b} className="quiz-tag quiz-tag--muted">
            {b}
          </span>
        ))}
      </div>
      <p className="case-question-list-prompt">{q.prompt}</p>
    </button>
  );
}

function QuestionWorkspace({ caseData, question, onBackToList, onRecordAttempt }) {
  const [answerText, setAnswerText] = useState('');
  const [askText, setAskText] = useState('');
  const [coachText, setCoachText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dataReleased, setDataReleased] = useState(false);
  const [givenDataText, setGivenDataText] = useState(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [solutionRevealed, setSolutionRevealed] = useState(false);
  const [revealedSolution, setRevealedSolution] = useState(null);
  const [revealLoading, setRevealLoading] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const exhibit = caseData.exhibits?.find((ex) => ex.question_number === question.number);
  const hasData = hasGivenData(question);
  const official = hasOfficialSolution(question);
  const mode = gradingMode(question);

  const runCoach = async (action, attemptMode, extra = {}) => {
    setLoading(true);
    setCoachText('');
    setError(null);
    let text = '';
    try {
      await streamCaseCoach(
        {
          action,
          caseId: caseData.id,
          questionNumber: question.number,
          dataReleased,
          ...extra,
        },
        (chunk) => {
          text += chunk;
          setCoachText(text);
        }
      );
      setHasInteracted(true);
      await onRecordAttempt(question.number, { mode: attemptMode });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = () => {
    if (!answerText.trim()) return;
    runCoach('grade', 'submit', { candidateAnswer: answerText.trim() });
  };

  const askQuestion = () => {
    if (!askText.trim()) return;
    runCoach('ask', 'ask', { userQuestion: askText.trim() });
  };

  const requestHint = () => {
    runCoach('hint', 'hint');
  };

  const releaseData = async () => {
    setDataLoading(true);
    setError(null);
    try {
      const { formatted } = await fetchGivenData(caseData.id, question.number);
      setGivenDataText(formatted || 'No data available for this question.');
      setDataReleased(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setDataLoading(false);
    }
  };

  const revealSolution = async () => {
    setRevealLoading(true);
    setError(null);
    try {
      const payload = await fetchSolutionReveal(caseData.id, question.number);
      setRevealedSolution(payload);
      setSolutionRevealed(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setRevealLoading(false);
    }
  };

  return (
    <div className="case-question-workspace">
      <button type="button" className="btn btn-ghost" style={{ marginBottom: 16 }} onClick={onBackToList}>
        ← All questions
      </button>

      <div className="quiz-card-tags" style={{ marginBottom: 12 }}>
        <span className="quiz-tag">Q{question.number}</span>
        <span className="quiz-tag quiz-tag--muted">{question.type?.replace(/_/g, ' ')}</span>
        {mode === 'outline' && <span className="quiz-tag">Outline grading</span>}
      </div>

      <p className="quiz-prompt">{question.prompt}</p>

      {exhibit && (
        <p className="case-question-exhibit" style={{ marginBottom: 16 }}>
          <a href={exhibit.url} target="_blank" rel="noreferrer">
            {exhibit.title}
          </a>
          {exhibit.description && ` — ${exhibit.description}`}
        </p>
      )}

      {question.what_tested && (
        <p className="card-body" style={{ marginBottom: 16, color: 'var(--muted)' }}>
          <strong style={{ color: 'var(--text)' }}>Tests:</strong> {question.what_tested}
        </p>
      )}

      {caseData.format === 'interviewer_led' && hasData && !dataReleased && (
        <p className="card-body" style={{ marginBottom: 12, fontSize: 13 }}>
          Interviewer-led: request data before doing the math (same as a live case).
        </p>
      )}

      {hasData && (
        <div style={{ marginBottom: 16 }}>
          {!dataReleased ? (
            <button type="button" className="btn btn-ghost" disabled={dataLoading} onClick={releaseData}>
              {dataLoading ? <LoadingDot /> : 'Request given data'}
            </button>
          ) : (
            <div className="prompt-card">
              <div className="practice-shell-label">Given data</div>
              <pre className="data-pre">{givenDataText}</pre>
            </div>
          )}
        </div>
      )}

      <div className="ai-box" style={{ marginBottom: 16 }}>
        <div className="ai-header">
          <span className="loading-dot" />
          <span className="ai-label">Your answer</span>
        </div>
        <div className="ai-body">
          <textarea
            className="ai-textarea"
            placeholder="Structure, math, and recommendation for this question…"
            value={answerText}
            onChange={(e) => setAnswerText(e.target.value)}
            style={{ minHeight: 140 }}
          />
          <div className="btn-row">
            <button
              type="button"
              className="btn btn-primary"
              disabled={loading || !answerText.trim()}
              onClick={submitAnswer}
            >
              {loading && answerText.trim() ? <LoadingDot /> : 'Submit answer'}
            </button>
            <button type="button" className="btn btn-ghost" disabled={loading} onClick={requestHint}>
              Hint
            </button>
          </div>
        </div>
      </div>

      <div className="ai-box" style={{ marginBottom: 16 }}>
        <div className="ai-header">
          <span className="loading-dot" />
          <span className="ai-label">Ask a question</span>
        </div>
        <div className="ai-body">
          <textarea
            className="ai-textarea"
            placeholder="e.g. Should I segment by channel first? What clarifying question should I ask?"
            value={askText}
            onChange={(e) => setAskText(e.target.value)}
            style={{ minHeight: 80 }}
          />
          <div className="btn-row">
            <button
              type="button"
              className="btn btn-ghost"
              disabled={loading || !askText.trim()}
              onClick={askQuestion}
            >
              Ask coach
            </button>
          </div>
        </div>
      </div>

      {error && <p style={{ color: 'var(--wrong)', marginBottom: 12 }}>{error}</p>}

      {(coachText || loading) && (
        <div className="ai-box" style={{ marginBottom: 16 }}>
          <div className="ai-header">
            <span className="ai-label">Coach feedback</span>
          </div>
          <div className="ai-body">
            <div className="ai-response-text">
              {coachText}
              {loading && !coachText && <LoadingDot />}
            </div>
          </div>
        </div>
      )}

      <div className="quiz-card" style={{ marginTop: 8 }}>
        {!solutionRevealed ? (
          <>
            {!hasInteracted && (
              <p className="card-body" style={{ marginBottom: 12 }}>
                Submit an answer or ask the coach before revealing reference material.
              </p>
            )}
            <button
              type="button"
              className="btn btn-ghost"
              disabled={!hasInteracted || revealLoading}
              onClick={revealSolution}
            >
              {revealLoading ? <LoadingDot /> : official ? 'Reveal official solution' : 'Reveal reference notes'}
            </button>
          </>
        ) : (
          <div className="card-body">
            <div className="practice-shell-label">
              {official ? 'Official solution' : 'Reference (no full official write-up in bank)'}
            </div>
            {revealedSolution?.worked_solution && (
              <p style={{ marginTop: 8, whiteSpace: 'pre-wrap' }}>{revealedSolution.worked_solution}</p>
            )}
            {!revealedSolution?.worked_solution && (
              <p style={{ marginTop: 8, color: 'var(--muted)' }}>
                No worked solution in the case pack — use coach feedback above as your guide.
              </p>
            )}
            {revealedSolution?.good_answer && (
              <>
                <strong style={{ display: 'block', marginTop: 16 }}>Good answer</strong>
                <p style={{ marginTop: 8 }}>{revealedSolution.good_answer}</p>
              </>
            )}
            {revealedSolution?.better_answer && (
              <>
                <strong style={{ display: 'block', marginTop: 16 }}>Stronger answer</strong>
                <p style={{ marginTop: 8 }}>{revealedSolution.better_answer}</p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function CaseQuestionProgressBar({ attempted, total }) {
  if (!total) return null;
  const pct = Math.round((attempted / total) * 100);
  return (
    <div className="case-question-progress" aria-label={`${attempted} of ${total} questions attempted`}>
      <div className="case-question-progress-track">
        <div className="case-question-progress-fill" style={{ width: `${pct}%` }} />
      </div>
      <span className="case-question-progress-label">
        {attempted} / {total} attempted ({pct}%)
      </span>
    </div>
  );
}

export function CaseQuestionPractice({ caseData, onBack }) {
  const questions = caseData.questions ?? [];
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('all');
  const { attempts, record, refresh } = useCaseQuestionAttempts(caseData.id);
  const { refresh: refreshProgress } = useProgress();

  const stats = useMemo(() => caseQuestionStats(questions), [questions]);
  const attemptedCount = Object.keys(attempts).length;

  const handleRecord = async (questionNumber, meta) => {
    await record(questionNumber, meta);
    refreshProgress();
  };

  const filtered = useMemo(() => {
    if (filter === 'math') return questions.filter((q) => q.type === 'case_math');
    if (filter === 'data') return questions.filter((q) => hasGivenData(q));
    if (filter === 'outline') return questions.filter((q) => gradingMode(q) === 'outline');
    return questions;
  }, [questions, filter]);

  if (!questions.length) {
    return (
      <div>
        <button type="button" className="btn btn-ghost" style={{ marginBottom: 24 }} onClick={onBack}>
          ← Back
        </button>
        <p className="card-body">This case has no structured questions in the bank yet.</p>
      </div>
    );
  }

  if (selected) {
    return (
      <QuestionWorkspace
        caseData={caseData}
        question={selected}
        onRecordAttempt={handleRecord}
        onBackToList={() => {
          setSelected(null);
          refresh();
        }}
      />
    );
  }

  return (
    <div className="case-question-practice">
      <button type="button" className="btn btn-ghost" style={{ marginBottom: 16 }} onClick={onBack}>
        ← Choose mode
      </button>
      <p className="case-brief-meta" style={{ marginBottom: 8 }}>
        {formatCaseMeta(caseData)}
      </p>
      <h2 className="module-title" style={{ fontSize: 22, marginBottom: 8 }}>
        Question practice
      </h2>
      <p className="module-subtitle" style={{ marginBottom: 16 }}>
        {stats.total} questions · {stats.withSolution} with official/sample solutions · {stats.withData}{' '}
        with given data
        {attemptedCount > 0 && ` · ${attemptedCount} saved`}
      </p>

      <CaseQuestionProgressBar attempted={attemptedCount} total={stats.total} />

      {caseData.opening_prompt && (
        <Collapsible title="Case opening (context only)" defaultOpen={false} className="case-question-opening">
          <div className="card-body">{caseData.opening_prompt}</div>
        </Collapsible>
      )}

      <div className="case-question-filters">
        {[
          ['all', 'All'],
          ['math', 'Math'],
          ['data', 'Has data'],
          ['outline', 'Outline only'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`firm-chip ${filter === id ? 'active' : ''}`}
            onClick={() => setFilter(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="case-question-list">
        {filtered.map((q) => (
          <QuestionListItem
            key={q._key ?? q.number}
            q={q}
            attempts={attempts}
            active={false}
            onClick={() => setSelected(q)}
          />
        ))}
      </div>
      {filtered.length === 0 && (
        <p className="card-body" style={{ marginTop: 16 }}>No questions match this filter.</p>
      )}
    </div>
  );
}
