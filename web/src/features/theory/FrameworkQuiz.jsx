import { useCallback, useEffect, useState } from 'react';
import { getTheoryModule } from '../../lib/theory';
import { BANK_SIZE, loadTheoryQuizBank } from '../../lib/theoryQuiz';
import { saveFrameworkQuizAttempt } from '../../lib/db';
import { streamChat } from '../../lib/ai';
import { LoadingDot } from '../../components/LoadingDot';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function emptyQuestionState() {
  return {
    selected: null,
    shortText: '',
    submitted: false,
    correct: null,
    feedback: '',
    grading: false,
  };
}

export function FrameworkQuiz({ moduleId }) {
  const theory = getTheoryModule(moduleId);
  const [deck, setDeck] = useState([]);
  const [deckIndex, setDeckIndex] = useState(0);
  const [loadingBank, setLoadingBank] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [answered, setAnswered] = useState(0);
  const [qState, setQState] = useState(emptyQuestionState);

  const current = deck[deckIndex] ?? null;
  const complete = deck.length > 0 && deckIndex >= deck.length;

  const loadBank = useCallback(async () => {
    setLoadingBank(true);
    setLoadError(null);
    setDeck([]);
    setDeckIndex(0);
    setAnswered(0);
    setQState(emptyQuestionState());

    try {
      const questions = await loadTheoryQuizBank(moduleId);
      if (questions.length === 0) {
        setDeck([]);
        return;
      }
      if (questions.length !== BANK_SIZE) {
        setLoadError(`Only ${questions.length} of ${BANK_SIZE} questions available — run quiz:generate for this module.`);
      }
      setDeck(shuffle(questions));
      setDeckIndex(0);
    } catch (e) {
      setLoadError(e.message);
      setDeck([]);
    } finally {
      setLoadingBank(false);
    }
  }, [moduleId]);

  useEffect(() => {
    loadBank();
  }, [loadBank]);

  const patchQ = (patch) => setQState((s) => ({ ...s, ...patch }));

  const onNext = () => {
    if (deckIndex + 1 >= deck.length) {
      setDeckIndex(deck.length);
      return;
    }
    setDeckIndex((i) => i + 1);
    setQState(emptyQuestionState());
  };

  const submitMcq = async () => {
    if (qState.selected == null || !current) return;
    const isCorrect = qState.selected === current.correctIndex;
    patchQ({
      correct: isCorrect,
      feedback: current.explanation,
      submitted: true,
    });
    setAnswered((n) => n + 1);
    await saveFrameworkQuizAttempt({
      moduleId,
      questionId: current.id,
      questionSource: 'bank',
      selectedIndex: qState.selected,
      correct: isCorrect,
    });
  };

  const submitShort = async () => {
    if (!qState.shortText.trim() || !current) return;
    patchQ({ grading: true, submitted: true });
    let aiFeedback = '';
    try {
      const rubric = current.rubric.map((r, i) => `${i + 1}. ${r}`).join('\n');
      await streamChat(
        {
          system:
            'You grade MBB consulting practice answers. Be concise. For each rubric line, say Met or Gap. End with PASS or NEEDS WORK and 2 sentences of coaching.',
          prompt: `Framework: ${theory.title}

Question: ${current.prompt}

Rubric:
${rubric}

Reference answer (guide, not exhaustive):
${current.sampleAnswer}

Candidate answer:
${qState.shortText.trim()}

Grade the candidate answer.`,
          max_tokens: 600,
        },
        (chunk) => {
          aiFeedback += chunk;
          patchQ({ feedback: aiFeedback });
        }
      );
      const passed = /PASS/i.test(aiFeedback) && !/NEEDS WORK/i.test(aiFeedback.split('PASS')[0]);
      patchQ({ correct: passed, grading: false });
      setAnswered((n) => n + 1);
      await saveFrameworkQuizAttempt({
        moduleId,
        questionId: current.id,
        questionSource: 'bank',
        responseText: qState.shortText.trim(),
        correct: passed,
        aiFeedback,
      });
    } catch (e) {
      patchQ({ feedback: e.message, correct: false, grading: false });
    }
  };

  if (loadingBank) {
    return (
      <section className="framework-quiz">
        <h2 className="framework-quiz-title">Framework Quiz — {theory.title}</h2>
        <LoadingDot label="Loading questions…" />
      </section>
    );
  }

  if (!deck.length) {
    return (
      <section className="framework-quiz">
        <h2 className="framework-quiz-title">Framework Quiz — {theory.title}</h2>
        <p className="framework-quiz-empty">
          No quiz for this topic yet. Generate 10 questions with{' '}
          <code>npm run quiz:generate -- --module {moduleId}</code>
        </p>
      </section>
    );
  }

  if (complete) {
    return (
      <section className="framework-quiz">
        <h2 className="framework-quiz-title">Framework Quiz — {theory.title}</h2>
        <p className="framework-quiz-meta">You finished all {deck.length} questions.</p>
        <button type="button" className="btn btn-primary" onClick={loadBank}>
          Restart quiz
        </button>
      </section>
    );
  }

  return (
    <section className="framework-quiz">
      <div className="framework-quiz-header">
        <h2 className="framework-quiz-title">Framework Quiz — {theory.title}</h2>
        <p className="framework-quiz-meta">
          Question {deckIndex + 1} of {deck.length}
          {answered > 0 && ` · ${answered} answered`}
        </p>
        {loadError && <p className="framework-quiz-warn">{loadError}</p>}
      </div>

      {current && (
        <div className="quiz-card">
          <div className="quiz-card-tags">
            <span className="quiz-tag">{current.type === 'mcq' ? 'Multiple choice' : 'Short answer'}</span>
            <span className="quiz-tag quiz-tag--muted">{current.kind}</span>
          </div>
          <p className="quiz-prompt">{current.prompt}</p>

          {current.type === 'mcq' && (
            <div className="quiz-options">
              {current.options.map((opt, i) => {
                let state = '';
                if (qState.submitted) {
                  if (i === current.correctIndex) state = 'correct';
                  else if (i === qState.selected) state = 'wrong';
                } else if (i === qState.selected) state = 'selected';
                return (
                  <button
                    key={`${current.id}-opt-${i}`}
                    type="button"
                    className={`quiz-option ${state}`}
                    disabled={qState.submitted}
                    onClick={() => patchQ({ selected: i })}
                  >
                    <span className="quiz-option-letter">{String.fromCharCode(65 + i)}</span>
                    {opt}
                  </button>
                );
              })}
            </div>
          )}

          {current.type === 'short_answer' && (
            <textarea
              className="ai-textarea quiz-short-input"
              value={qState.shortText}
              onChange={(e) => patchQ({ shortText: e.target.value })}
              disabled={qState.submitted}
              placeholder="Apply the framework in 3–5 sentences…"
            />
          )}

          {!qState.submitted && (
            <div className="btn-row">
              <button
                type="button"
                className="btn btn-primary"
                disabled={
                  qState.grading ||
                  (current.type === 'mcq' ? qState.selected == null : !qState.shortText.trim())
                }
                onClick={current.type === 'mcq' ? submitMcq : submitShort}
              >
                {qState.grading ? <LoadingDot /> : 'Submit'}
              </button>
            </div>
          )}

          {qState.submitted && (
            <div className={`quiz-result ${qState.correct ? 'quiz-result--pass' : 'quiz-result--fail'}`}>
              <strong>{qState.correct ? 'Correct' : 'Review'}</strong>
              <p className="quiz-feedback">{qState.feedback}</p>
              <div className="btn-row">
                <button type="button" className="btn btn-primary" onClick={onNext}>
                  {deckIndex + 1 >= deck.length ? 'Finish' : 'Next question'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
