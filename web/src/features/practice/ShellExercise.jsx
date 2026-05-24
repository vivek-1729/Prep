import { useEffect, useState } from 'react';
import { streamChat } from '../../lib/ai';
import { savePracticeSession } from '../../lib/db';
import { useProgress } from '../../hooks/useProgress';
import { ModuleHeader } from '../../components/ModuleHeader';
import { PlaceholderState } from '../../components/PlaceholderState';
import { LoadingDot } from '../../components/LoadingDot';

function pickRandom(items) {
  if (!items?.length) return null;
  return items[Math.floor(Math.random() * items.length)];
}

export function ShellExercise({
  title,
  bank,
  bankLoading,
  exerciseType,
  emptyTitle,
  emptyHint,
  placeholder,
  systemPrompt,
  formatPrompt,
  formatFeedbackUser,
}) {
  const { refresh: refreshProgress } = useProgress();
  const [item, setItem] = useState(null);
  const [input, setInput] = useState('');
  const [aiText, setAiText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!bankLoading && bank?.length) setItem(pickRandom(bank));
  }, [bank, bankLoading]);

  const newPrompt = () => {
    setItem(pickRandom(bank));
    setInput('');
    setAiText('');
    setError(null);
  };

  const submit = async () => {
    if (!input.trim() || !item) return;
    setLoading(true);
    setAiText('');
    setError(null);
    const promptUsed = formatPrompt(item);
    let feedback = '';
    try {
      await streamChat(
        {
          prompt: formatFeedbackUser(item, input.trim()),
          system: systemPrompt,
        },
        (chunk) => {
          feedback += chunk;
          setAiText((p) => p + chunk);
        }
      );
      await savePracticeSession({
        exerciseType,
        sourceId: item.id,
        promptUsed,
        responseText: input.trim(),
        aiFeedback: feedback,
      });
      refreshProgress();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (bankLoading) {
    return (
      <div>
        <ModuleHeader tag="Practice" title={title} />
        <LoadingDot label="Loading prompts…" />
      </div>
    );
  }

  if (!bank?.length) {
    return (
      <div>
        <ModuleHeader tag="Practice" title={title} />
        <PlaceholderState title={emptyTitle} message="No questions in the content bank yet." hint={emptyHint} />
      </div>
    );
  }

  if (!item) return null;

  return (
    <div>
      <ModuleHeader tag="Practice" title={title} />
      <div className="ai-box" style={{ marginBottom: 20 }}>
        <div className="ai-header">
          <span className="loading-dot" />
          <span className="ai-label">Your prompt</span>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ marginLeft: 'auto', padding: '4px 12px', fontSize: 12 }}
            onClick={newPrompt}
          >
            New prompt
          </button>
        </div>
        <div className="ai-body">
          <div className="prompt-card">{formatPrompt(item)}</div>
        </div>
      </div>
      <div className="ai-box">
        <div className="ai-header">
          <span className="loading-dot" />
          <span className="ai-label">Your response</span>
        </div>
        <div className="ai-body">
          <textarea
            className="ai-textarea"
            placeholder={placeholder}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            style={{ minHeight: 160 }}
          />
          <div className="btn-row">
            <button type="button" className="btn btn-primary" onClick={submit} disabled={loading || !input.trim()}>
              {loading ? <LoadingDot /> : 'Get AI feedback'}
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
    </div>
  );
}
