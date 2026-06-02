const PHASE_LABELS = {
  idle: 'Talk mode',
  listening: 'Listening…',
  thinking: 'Thinking…',
  speaking: 'Speaking…',
  error: 'Error',
};

export function TalkModeToggle({ enabled, onChange, configured, disabled }) {
  if (configured === false) {
    return (
      <span className="talk-mode-hint" title="Add DEEPGRAM_API_KEY to .env">
        Talk mode unavailable
      </span>
    );
  }

  return (
    <label className={`talk-mode-toggle ${disabled ? 'talk-mode-toggle--disabled' : ''}`}>
      <input
        type="checkbox"
        checked={enabled}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled || configured === null}
      />
      <span className="talk-mode-toggle-track" aria-hidden />
      <span>Talk mode</span>
    </label>
  );
}

export function TalkModePanel({ phase, liveTranscript, error, onBargeIn, visible }) {
  if (!visible) return null;

  const listening = phase === 'listening';
  const active = listening || phase === 'speaking' || phase === 'thinking';

  return (
    <div className="talk-mode-panel">
      <button
        type="button"
        className={`talk-orb ${listening ? 'talk-orb--listening' : ''} ${phase === 'speaking' ? 'talk-orb--speaking' : ''} ${phase === 'thinking' ? 'talk-orb--thinking' : ''}`}
        onClick={onBargeIn}
        title={phase === 'speaking' ? 'Tap to interrupt' : undefined}
        aria-label={PHASE_LABELS[phase] || 'Talk mode'}
      >
        <span className="talk-orb-ring" />
        <span className="talk-orb-core" />
      </button>
      <p className="talk-mode-status">{PHASE_LABELS[phase] || phase}</p>
      {liveTranscript && <p className="talk-mode-transcript">{liveTranscript}</p>}
      {error && <p className="talk-mode-error">{error}</p>}
      {active && (
        <p className="talk-mode-hint">
          {phase === 'speaking' ? 'Tap the orb to interrupt' : 'Speak naturally — pauses end your turn'}
        </p>
      )}
    </div>
  );
}
