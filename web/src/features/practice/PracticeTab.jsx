import { useState, useEffect } from 'react';
import writtenCases from '@content/written_cases.json';
import { loadContentBank } from '../../lib/content';
import { useProgress } from '../../hooks/useProgress';
import { BackButton } from '../../components/BackButton';
import { ModuleHeader } from '../../components/ModuleHeader';
import { PlaceholderState } from '../../components/PlaceholderState';
import { PracticeLanding } from './PracticeLanding';
import { MathDrills } from './MathDrills';
import { ShellExercise } from './ShellExercise';
import { FullCasePrep } from './FullCasePrep';

function useContentBank(table) {
  const [bank, setBank] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    loadContentBank(table).then((rows) => {
      setBank(rows);
      setLoading(false);
    });
  }, [table]);
  return { bank, loading };
}

export function PracticeTab() {
  const [active, setActive] = useState(null);
  const { stats } = useProgress();
  const marketSizing = useContentBank('market_sizing_questions');
  const framework = useContentBank('framework_builder_prompts');
  const caseMath = useContentBank('case_math_problems');
  const brainstorming = useContentBank('brainstorming_questions');

  const casePill = stats
    ? `${stats.casesCompleted} / ${stats.casesGoal} cases completed`
    : '… / 25 cases completed';

  if (active === 'math') {
    return (
      <main className="main main--full">
        <BackButton onClick={() => setActive(null)} />
        <MathDrills />
      </main>
    );
  }

  if (active === 'full-case') {
    return (
      <main className="main main--full">
        <BackButton onClick={() => setActive(null)} />
        <FullCasePrep casesCompleted={stats?.casesCompleted ?? 0} />
      </main>
    );
  }

  if (active === 'market-sizing') {
    return (
      <main className="main main--full">
        <BackButton onClick={() => setActive(null)} />
        <ShellExercise
          title="Market Sizing"
          bank={marketSizing.bank}
          bankLoading={marketSizing.loading}
          exerciseType="market_sizing"
          emptyTitle="Market sizing bank empty"
          emptyHint="content/market_sizing.json → npm run seed"
          placeholder="Walk through segmentation, assumptions, and math step by step…"
          systemPrompt="You are an MBB coach evaluating market sizing. Assess segmentation, assumption quality, arithmetic, and communication."
          formatPrompt={(item) => item.question}
          formatFeedbackUser={(item, response) =>
            `Question: ${item.question}\nApproach hint: ${item.approach}\n\nCandidate estimate:\n${response}\n\nGive structured feedback.`
          }
        />
      </main>
    );
  }

  if (active === 'framework') {
    return (
      <main className="main main--full">
        <BackButton onClick={() => setActive(null)} />
        <ShellExercise
          title="Framework Builder"
          bank={framework.bank}
          bankLoading={framework.loading}
          exerciseType="framework_builder"
          emptyTitle="Framework prompts empty"
          emptyHint="content/framework_builder.json → npm run seed"
          placeholder="Present your opening structure — buckets, logic, hypothesis…"
          systemPrompt="You are an MBB coach evaluating case openings. Assess MECE-ness, relevance, hypothesis orientation, and clarity."
          formatPrompt={(item) => item.opening_prompt}
          formatFeedbackUser={(item, response) =>
            `Case opening (${item.industry}, ${item.type}):\n${item.opening_prompt}\n\nCandidate structure:\n${response}\n\nFeedback:`
          }
        />
      </main>
    );
  }

  if (active === 'case-math') {
    return (
      <main className="main main--full">
        <BackButton onClick={() => setActive(null)} />
        <ShellExercise
          title="Case Math"
          bank={caseMath.bank}
          bankLoading={caseMath.loading}
          exerciseType="case_math"
          emptyTitle="Case math bank empty"
          emptyHint="content/case_math.json → npm run seed"
          placeholder="Show your work step by step…"
          systemPrompt="You are an MBB coach evaluating case math. Assess accuracy, structure, and communication of calculations."
          formatPrompt={(item) => `${item.prompt}\n\nGiven: ${item.given_data}`}
          formatFeedbackUser={(item, response) =>
            `Problem: ${item.prompt}\nExpected answer: ${item.correct_answer}\nSolution: ${item.worked_solution}\n\nCandidate work:\n${response}\n\nFeedback:`
          }
        />
      </main>
    );
  }

  if (active === 'brainstorming') {
    return (
      <main className="main main--full">
        <BackButton onClick={() => setActive(null)} />
        <ShellExercise
          title="Brainstorming"
          bank={brainstorming.bank}
          bankLoading={brainstorming.loading}
          exerciseType="brainstorming"
          emptyTitle="Brainstorming bank empty"
          emptyHint="content/brainstorming.json → npm run seed"
          placeholder="List MECE buckets and ideas within each…"
          systemPrompt="You are an MBB coach evaluating brainstorming. Assess structure, creativity, comprehensiveness, and prioritization."
          formatPrompt={(item) => item.question}
          formatFeedbackUser={(item, response) =>
            `Prompt: ${item.question}\nSuggested buckets (reference): ${item.suggested_buckets}\n\nCandidate:\n${response}\n\nFeedback:`
          }
        />
      </main>
    );
  }

  if (active === 'written-case') {
    return (
      <main className="main main--full">
        <BackButton onClick={() => setActive(null)} />
        <ModuleHeader tag="Practice" title="Written Case" subtitle="Timed written case simulation." />
        {writtenCases.length ? (
          <p className="card-body">Content ready — full module ships in Phase 3.</p>
        ) : (
          <PlaceholderState
            title="Phase 3"
            message="Written case module with 20-minute timer and exhibit display."
            hint="content/written_cases.json"
          />
        )}
      </main>
    );
  }

  return (
    <main className="main main--full">
      <PracticeLanding casePill={casePill} onSelect={setActive} />
    </main>
  );
}
