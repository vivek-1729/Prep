import { useState, useRef, useEffect } from 'react';
import { streamChat } from '../../lib/ai';
import { streamCaseInterview } from '../../lib/case-interview-api';
import { saveCaseSession } from '../../lib/db';
import { loadCases } from '../../lib/content';
import { useProgress } from '../../hooks/useProgress';
import { CASE_GOAL } from '../../lib/supabase';
import { ModuleHeader } from '../../components/ModuleHeader';
import { PlaceholderState } from '../../components/PlaceholderState';
import { LoadingDot } from '../../components/LoadingDot';
import { CaseBrief } from '../../components/CaseBrief';
import { CaseLibrary } from './CaseLibrary';
import { CaseQuestionPractice, CaseQuestionProgressBar } from './CaseQuestionPractice';
import { useCaseQuestionAttempts } from '../../hooks/useCaseQuestionAttempts';
import { caseQuestionStats } from '../../lib/cases/question-meta';

const MODES = [
  { id: 'guided', title: 'Guided Case', desc: 'Step-by-step with prompts at each stage' },
  { id: 'free', title: 'Free Practice', desc: 'Full simulation — AI responds as interviewer' },
  { id: 'library', title: 'Case Library', desc: 'Browse official cases by firm and type' },
];

function PickModeView({ selectedCase, onBack, onQuestionPractice, onGuided, onFree }) {
  const { attempts } = useCaseQuestionAttempts(selectedCase.id);
  const qStats = caseQuestionStats(selectedCase.questions ?? []);
  const attempted = Object.keys(attempts).length;

  return (
    <div>
      <button type="button" className="btn btn-ghost" style={{ marginBottom: 24 }} onClick={onBack}>
        ← Library
      </button>
      <ModuleHeader tag="Practice" title={selectedCase.title} subtitle={selectedCase.opening_prompt} />
      <CaseBrief caseData={selectedCase} compact />
      {qStats.total > 0 && (
        <div style={{ marginTop: 16, maxWidth: 420 }}>
          <CaseQuestionProgressBar attempted={attempted} total={qStats.total} />
        </div>
      )}
      <div className="case-modes" style={{ marginTop: 24 }}>
        <div className="case-mode-card" onClick={onQuestionPractice}>
          <div className="case-mode-title">Question practice</div>
          <div className="case-mode-desc">
            Per-question coach, data release, and progress across all {qStats.total} questions
            {attempted > 0 && ` · ${attempted} done`}
          </div>
        </div>
        <div className="case-mode-card" onClick={onGuided}>
          <div className="case-mode-title">Guided interview</div>
          <div className="case-mode-desc">
            Full case with coaching through {qStats.total} questions
          </div>
        </div>
        <div className="case-mode-card" onClick={onFree}>
          <div className="case-mode-title">Free simulation</div>
          <div className="case-mode-desc">{selectedCase.format_label} interviewer roleplay</div>
        </div>
      </div>
    </div>
  );
}

export function FullCasePrep({ casesCompleted = 0 }) {
  const { refresh } = useProgress();
  const [cases, setCases] = useState([]);
  const [casesLoading, setCasesLoading] = useState(true);
  const [view, setView] = useState('menu');
  const [mode, setMode] = useState(null);
  const [selectedCase, setSelectedCase] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const startedAtRef = useRef(null);
  const endRef = useRef(null);

  useEffect(() => {
    loadCases().then((rows) => {
      setCases(rows);
      setCasesLoading(false);
    });
  }, []);

  const scroll = () => setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);

  const startInterview = async (interviewMode, caseCtx) => {
    setMode(interviewMode);
    setSelectedCase(caseCtx ?? null);
    setView('chat');
    setMessages([]);
    setLoading(true);
    setError(null);
    startedAtRef.current = Date.now();
    const openingUser = {
      role: 'user',
      content: caseCtx
        ? 'Begin the case interview. Present only the opening prompt — do not reveal later questions or data yet.'
        : 'Begin the case interview now. Present the opening case prompt.',
    };
    try {
      let intro = '';
      if (caseCtx?.id) {
        await streamCaseInterview(
          { caseId: caseCtx.id, mode: interviewMode, messages: [openingUser] },
          (chunk) => {
            intro += chunk;
          }
        );
      } else {
        await streamChat(
          {
            messages: [openingUser],
            system:
              interviewMode === 'guided'
                ? 'You are an MBB case interviewer running a guided case. Guide clarifying questions → structure → analysis → synthesis.'
                : 'You are a senior MBB interviewer. Present a realistic case and respond naturally. Debrief at the end.',
          },
          (chunk) => {
            intro += chunk;
          }
        );
      }
      setMessages([{ role: 'interviewer', text: intro }]);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
      scroll();
    }
  };

  const persistSession = async () => {
    if (!messages.length || !mode) return;
    const durationSeconds = startedAtRef.current
      ? Math.floor((Date.now() - startedAtRef.current) / 1000)
      : null;
    const transcript = messages.map((m) => ({ role: m.role, content: m.text }));
    try {
      await saveCaseSession({
        mode,
        caseId: selectedCase?.id ?? null,
        transcript,
        durationSeconds,
      });
      refresh();
    } catch (e) {
      console.error('Failed to save case session', e);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput('');
    const next = [...messages, { role: 'user', text: userMsg }];
    setMessages(next);
    setLoading(true);
    setError(null);

    const apiMessages = next.map((m) => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.text,
    }));

    try {
      let response = '';
      setMessages((prev) => [...prev, { role: 'interviewer', text: '', streaming: true }]);
      if (selectedCase?.id && (mode === 'guided' || mode === 'free')) {
        await streamCaseInterview(
          { caseId: selectedCase.id, mode, messages: apiMessages },
          (chunk) => {
            response += chunk;
            setMessages((prev) => {
              const copy = [...prev];
              copy[copy.length - 1] = { role: 'interviewer', text: response, streaming: true };
              return copy;
            });
          }
        );
      } else {
        await streamChat({ messages: apiMessages }, (chunk) => {
          response += chunk;
          setMessages((prev) => {
            const copy = [...prev];
            copy[copy.length - 1] = { role: 'interviewer', text: response, streaming: true };
            return copy;
          });
        });
      }
      setMessages((prev) => {
        const copy = [...prev];
        copy[copy.length - 1] = { role: 'interviewer', text: response };
        return copy;
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
      scroll();
    }
  };

  const reset = async () => {
    await persistSession();
    setView('menu');
    setMode(null);
    setSelectedCase(null);
    setMessages([]);
    setError(null);
    startedAtRef.current = null;
  };

  if (view === 'library') {
    return (
      <div>
        <button type="button" className="btn btn-ghost" style={{ marginBottom: 24 }} onClick={() => setView('menu')}>
          ← Back
        </button>
        <ModuleHeader
          tag="Practice"
          title="Case Library"
          subtitle="Official firm cases with structured questions and exhibits. Select a case to preview, then practice."
        />
        {!casesLoading && !cases.length ? (
          <PlaceholderState
            title="No cases loaded"
            message="Add *-cases.json files to content/ and run npm run cases:validate"
            hint="content/mckinsey-cases.json, content/bain-bcg-cases.json"
          />
        ) : (
          <CaseLibrary
            cases={cases}
            loading={casesLoading}
            onSelect={(c) => {
              setSelectedCase(c);
              setView('pick-mode');
            }}
          />
        )}
      </div>
    );
  }

  if (view === 'pick-mode' && selectedCase) {
    return (
      <PickModeView
        selectedCase={selectedCase}
        onBack={() => setView('library')}
        onQuestionPractice={() => setView('question-practice')}
        onGuided={() => startInterview('guided', selectedCase)}
        onFree={() => startInterview('free', selectedCase)}
      />
    );
  }

  if (view === 'question-practice' && selectedCase) {
    return (
      <div>
        <CaseQuestionPractice
          caseData={selectedCase}
          onBack={() => setView('pick-mode')}
        />
      </div>
    );
  }

  if (view === 'chat') {
    return (
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-ghost" onClick={reset}>
            ← End & save
          </button>
          <span className="module-tag" style={{ margin: 0 }}>
            {MODES.find((m) => m.id === mode)?.title}
            {selectedCase ? ` · ${selectedCase.title}` : ''}
          </span>
          {selectedCase?.format_label && (
            <span className="pill pill--muted" style={{ margin: 0 }}>
              {selectedCase.format_label}
            </span>
          )}
          {selectedCase?.questions?.length > 0 && (
            <button
              type="button"
              className="btn btn-ghost"
              style={{ marginLeft: 'auto' }}
              onClick={() => setView('question-practice')}
            >
              Question practice →
            </button>
          )}
        </div>
        {error && <p style={{ color: 'var(--wrong)', marginBottom: 12 }}>{error}</p>}
        <div className="chat-window">
          <div className="chat-messages">
            {messages.length === 0 && loading && (
              <div style={{ textAlign: 'center', margin: 'auto', color: 'var(--muted)' }}>
                <LoadingDot label="Setting up your case…" />
              </div>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={`chat-msg ${msg.role === 'user' ? 'user' : ''}`}>
                <div className="chat-avatar">{msg.role === 'user' ? 'YOU' : 'AI'}</div>
                <div className="chat-bubble">{msg.text}</div>
              </div>
            ))}
            {loading && messages.length > 0 && messages[messages.length - 1]?.role === 'user' && (
              <div className="chat-msg">
                <div className="chat-avatar">AI</div>
                <div className="chat-bubble">
                  <LoadingDot />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>
          <div className="chat-input-row">
            <input
              className="chat-input"
              placeholder="Your response…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              disabled={loading || messages.length === 0}
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={sendMessage}
              disabled={loading || !input.trim() || messages.length === 0}
            >
              Send
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <ModuleHeader
        tag="Practice"
        title="Full Case Prep"
        subtitle="Official firm cases with full question banks — interviewer-led and candidate-led."
      />
      <div className="pill">
        {casesCompleted} / {CASE_GOAL} cases completed
        {!casesLoading && cases.length > 0 && ` · ${cases.length} in library`}
      </div>
      <div className="case-modes">
        {MODES.map((m) => (
          <div
            key={m.id}
            className="case-mode-card"
            onClick={() => {
              if (m.id === 'library') setView('library');
              else startInterview(m.id, null);
            }}
          >
            <div className="case-mode-title">{m.title}</div>
            <div className="case-mode-desc">{m.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
