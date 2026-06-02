import { useCallback, useEffect, useState } from 'react';
import { streamChat } from '../../lib/ai';
import { savePracticeSession } from '../../lib/db';
import { useProgress } from '../../hooks/useProgress';
import { useTalkMode } from '../../hooks/useTalkMode';
import { readTalkModePreference, writeTalkModePreference } from '../../lib/talk-mode-preference';
import { ModuleHeader } from '../../components/ModuleHeader';
import { PlaceholderState } from '../../components/PlaceholderState';
import { LoadingDot } from '../../components/LoadingDot';
import { TalkModePanel, TalkModeToggle } from '../../components/TalkModePanel';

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
  const [talkMode, setTalkMode] = useState(readTalkModePreference);
  const [talkEngage, setTalkEngage] = useState(0);
  const [talkIntro, setTalkIntro] = useState(null);

  useEffect(() => {
    if (!bankLoading && bank?.length) setItem(pickRandom(bank));
  }, [bank, bankLoading]);

  useEffect(() => {
    if (item && talkMode) {
      setTalkIntro(formatPrompt(item));
      setTalkEngage((n) => n + 1);
    }
  }, [item?.id]);

  const newPrompt = () => {
    const next = pickRandom(bank);
    setItem(next);
    setInput('');
    setAiText('');
    setError(null);
    if (talkMode && next) {
      setTalkIntro(formatPrompt(next));
      setTalkEngage((n) => n + 1);
    }
  };

  const runFeedback = useCallback(
    async (responseText) => {
      if (!item) return '';
      setLoading(true);
      setAiText('');
      setError(null);
      const promptUsed = formatPrompt(item);
      let feedback = '';
      try {
        await streamChat(
          {
            prompt: formatFeedbackUser(item, responseText),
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
          responseText,
          aiFeedback: feedback,
        });
        refreshProgress();
        return feedback;
      } catch (e) {
        setError(e.message);
        throw e;
      } finally {
        setLoading(false);
      }
    },
    [item, exerciseType, formatFeedbackUser, formatPrompt, systemPrompt, refreshProgress]
  );

  const submit = async () => {
    if (!input.trim() || !item) return;
    await runFeedback(input.trim());
  };

  const onTalkModeChange = (next) => {
    setTalkMode(next);
    writeTalkModePreference(next);
    if (next && item) {
      setTalkIntro(formatPrompt(item));
      setTalkEngage((n) => n + 1);
    } else {
      setTalkIntro(null);
    }
  };

  const talkSessionId = `${exerciseType}-${item?.id ?? 'none'}-${talkEngage}`;
  const talkActive = !!item && !bankLoading;

  const { phase: talkPhase, configured: voiceConfigured, error: talkError, liveTranscript, bargeIn } =
    useTalkMode({
      enabled: talkMode,
      active: talkActive && !bankLoading,
      sessionId: talkSessionId,
      initialSpeech: talkIntro,
      onTurn: async (text) => {
        setInput(text);
        return runFeedback(text);
      },
      onUserTranscript: setInput,
    });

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
      <div style={{ marginBottom: 16 }}>
        <TalkModeToggle
          enabled={talkMode}
          onChange={onTalkModeChange}
          configured={voiceConfigured}
          disabled={!item || bankLoading}
        />
      </div>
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
            readOnly={talkMode}
          />
          {!talkMode && (
            <div className="btn-row">
              <button type="button" className="btn btn-primary" onClick={submit} disabled={loading || !input.trim()}>
                {loading ? <LoadingDot /> : 'Get AI feedback'}
              </button>
            </div>
          )}
          <TalkModePanel
            visible={talkMode}
            phase={talkPhase}
            liveTranscript={liveTranscript}
            error={talkError}
            onBargeIn={bargeIn}
          />
          {(error || talkError) && (
            <p style={{ color: 'var(--wrong)', marginTop: 12 }}>{error || talkError}</p>
          )}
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
