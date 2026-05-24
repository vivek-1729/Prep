import { formatCaseMeta } from '../lib/cases/interview';
import { Collapsible } from './Collapsible';

function QuestionCard({ q, hideSpoilers }) {
  const hasSpoiler = !hideSpoilers && (q.given_data || q.worked_solution || q.what_tested);

  return (
    <div className="question-preview">
      <div className="question-preview-header">
        <span className="question-preview-num">Q{q.number}</span>
        <span className="question-preview-type">{q.type?.replace(/_/g, ' ')}</span>
      </div>
      <p className="question-preview-prompt">{q.prompt}</p>
      {hasSpoiler && (
        <Collapsible
          title="Data, solution & what it tests"
          defaultOpen
          hint="Collapse to hide spoilers"
          variant="spoiler"
          className="question-spoiler"
        >
          {q.what_tested && (
            <p className="card-body" style={{ marginBottom: 12 }}>
              <strong>Tests:</strong> {q.what_tested}
            </p>
          )}
          {q.given_data && (
            <div className="card-body" style={{ marginBottom: 12 }}>
              <strong>Given data:</strong>
              <pre className="data-pre">
                {typeof q.given_data === 'string' ? q.given_data : JSON.stringify(q.given_data, null, 2)}
              </pre>
            </div>
          )}
          {q.worked_solution && (
            <div className="card-body">
              <strong>Worked solution:</strong>
              <p style={{ marginTop: 8 }}>{q.worked_solution}</p>
            </div>
          )}
        </Collapsible>
      )}
    </div>
  );
}

export function CaseBrief({ caseData, compact, hideSpoilers = false }) {
  if (!caseData) return null;

  return (
    <div className={compact ? 'case-brief case-brief--compact' : 'case-brief'}>
      <div className="case-brief-meta">{formatCaseMeta(caseData)}</div>
      {caseData.source_url && (
        <a className="case-brief-link" href={caseData.source_url} target="_blank" rel="noreferrer">
          Official case →
        </a>
      )}
      {!compact && caseData.opening_prompt && (
        <Collapsible title="Opening prompt" defaultOpen>
          <div className="card-body">{caseData.opening_prompt}</div>
        </Collapsible>
      )}
      {!compact && !hideSpoilers && caseData.key_context?.length > 0 && (
        <Collapsible title="Key context (interviewer background)" defaultOpen={false} hint="Spoiler">
          <ul className="card-body list-disc">
            {caseData.key_context.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </Collapsible>
      )}
      {!compact && caseData.questions?.length > 0 && (
        <Collapsible
          title={`${caseData.questions.length} interview questions`}
          defaultOpen={!hideSpoilers}
          hint={hideSpoilers ? 'Use Question practice for blind prep' : 'Interview prompts'}
        >
          <div className="question-preview-list">
            {caseData.questions.map((q) => (
              <QuestionCard key={q._key ?? q.number} q={q} hideSpoilers={hideSpoilers} />
            ))}
          </div>
        </Collapsible>
      )}
      {!compact && !hideSpoilers && caseData.exhibits?.length > 0 && (
        <Collapsible title="Exhibits" defaultOpen hint="Case exhibits">
          <ul className="card-body link-list">
            {caseData.exhibits.map((ex) => (
              <li key={ex.id}>
                <a href={ex.url} target="_blank" rel="noreferrer">
                  {ex.title}
                </a>
                {ex.description && <span className="exhibit-desc"> — {ex.description}</span>}
              </li>
            ))}
          </ul>
        </Collapsible>
      )}
      {!compact && !hideSpoilers && caseData.framework_hint && (
        <Collapsible title="Framework hint" defaultOpen={false} hint="Spoiler" variant="spoiler">
          <div className="card-body">{caseData.framework_hint}</div>
        </Collapsible>
      )}
      {!hideSpoilers && caseData.interviewer_notes && (
        <Collapsible title="Interviewer notes" defaultOpen hint="Notes" variant="spoiler">
          <div className="card-body">{caseData.interviewer_notes}</div>
        </Collapsible>
      )}
    </div>
  );
}
