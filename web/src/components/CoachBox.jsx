import { useState } from 'react';
import { streamChat } from '../lib/ai';
import { LoadingDot } from './LoadingDot';

export function CoachBox({
  label = 'Ask the Coach',
  hint = 'Have a question? Ask away.',
  placeholder,
  buildUserPrompt,
  system,
  disabled,
}) {
  const [question, setQuestion] = useState('');
  const [aiText, setAiText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const ask = async () => {
    if (!question.trim() || disabled) return;
    setLoading(true);
    setAiText('');
    setError(null);
    try {
      await streamChat(
        {
          prompt: buildUserPrompt(question.trim()),
          system,
        },
        (chunk) => setAiText((p) => p + chunk)
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-box">
      <div className="ai-header">
        <span className="loading-dot" />
        <span className="ai-label">{label}</span>
      </div>
      <div className="ai-body">
        <p className="ai-prompt">{hint}</p>
        <textarea
          className="ai-textarea"
          placeholder={placeholder}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={disabled}
        />
        <div className="btn-row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={ask}
            disabled={loading || !question.trim() || disabled}
          >
            {loading ? <LoadingDot /> : 'Ask'}
          </button>
        </div>
        {error && (
          <div className="ai-response">
            <p className="ai-response-text" style={{ color: 'var(--wrong)' }}>
              {error}
            </p>
          </div>
        )}
        {(aiText || (loading && !error)) && (
          <div className="ai-response">
            <div className="ai-response-label">Coach response</div>
            <div className="ai-response-text">
              {aiText}
              {loading && !aiText && <LoadingDot />}
              {loading && aiText && <span className="streaming-cursor" />}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
