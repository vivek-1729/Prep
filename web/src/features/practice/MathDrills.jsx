import { useState, useRef } from 'react';
import { generateMathProblem } from '../../lib/math';
import { saveMathScore } from '../../lib/db';
import { useProgress } from '../../hooks/useProgress';
import { ModuleHeader } from '../../components/ModuleHeader';

export function MathDrills() {
  const { refresh } = useProgress();
  const [problem, setProblem] = useState(() => generateMathProblem());
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [elapsed, setElapsed] = useState(0);
  const inputRef = useRef(null);
  const timerRef = useRef(null);
  const startedRef = useRef(null);

  const startTimer = () => {
    if (timerRef.current) return;
    startedRef.current = Date.now();
    const t0 = startedRef.current;
    timerRef.current = setInterval(() => setElapsed(Math.floor((Date.now() - t0) / 1000)), 1000);
  };

  const stopTimer = () => {
    clearInterval(timerRef.current);
    timerRef.current = null;
  };

  const check = async () => {
    startTimer();
    const val = parseFloat(answer.replace(/,/g, ''));
    const tol = problem.tolerance ?? 0.5;
    const correct = Math.abs(val - problem.answer) <= tol;
    setResult(correct);
    stopTimer();
    const timeTaken = elapsed || (startedRef.current ? Math.floor((Date.now() - startedRef.current) / 1000) : 0);
    setScore((s) => ({
      correct: s.correct + (correct ? 1 : 0),
      total: s.total + 1,
    }));
    try {
      await saveMathScore({
        problemType: problem.type,
        correct,
        timeTakenSeconds: timeTaken,
      });
      refresh();
    } catch (e) {
      console.error('Failed to save math score', e);
    }
  };

  const next = () => {
    setProblem(generateMathProblem());
    setAnswer('');
    setResult(null);
    setElapsed(0);
    startedRef.current = null;
    stopTimer();
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter') {
      if (result !== null) next();
      else check();
    }
  };

  const accuracy = score.total ? Math.round((score.correct / score.total) * 100) : 0;

  return (
    <div>
      <ModuleHeader
        tag="Practice"
        title="Mental Math Drills"
        subtitle="Percentages, large numbers, CAGR, break-even — timed per question."
      />
      <div className="pill">
        {score.correct} / {score.total} correct · {accuracy}% this session
        {(result !== null || elapsed > 0) && ` · ${elapsed}s`}
      </div>
      <div className="card">
        <div className="math-problem">{problem.question}</div>
        <input
          ref={inputRef}
          className="math-input"
          placeholder="Your answer"
          value={answer}
          onChange={(e) => {
            setAnswer(e.target.value);
            if (!timerRef.current) startTimer();
          }}
          onKeyDown={handleKey}
          autoFocus
        />
        {result !== null && (
          <div className={`math-result ${result ? 'correct' : 'wrong'}`}>
            {result ? 'Correct' : `Answer: ${problem.answer.toLocaleString()}`}
          </div>
        )}
        <div className="btn-row" style={{ justifyContent: 'center', marginTop: 16 }}>
          {result === null ? (
            <button type="button" className="btn btn-primary" onClick={check} disabled={!answer.trim()}>
              Check
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={next}>
              Next problem →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
