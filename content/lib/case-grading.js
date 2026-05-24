/** @param {unknown} givenData */
export function formatGivenData(givenData) {
  if (!givenData) return null;
  if (typeof givenData === 'string') return givenData;
  return JSON.stringify(givenData, null, 2);
}

function hasOfficialSolution(question) {
  return Boolean(
    question.worked_solution?.trim?.() ||
      question.worked_solution ||
      question.good_answer ||
      question.better_answer
  );
}

function hasGivenData(question) {
  return Boolean(question.given_data);
}

function gradingMode(question) {
  return hasOfficialSolution(question) ? 'official' : 'outline';
}

const COACH_SYSTEM =
  'You are an expert MBB case coach. Be concise, structured, and direct. Never paste the full official solution unless the user explicitly asks to see it or has already submitted a serious attempt.';

/**
 * @param {object} caseData
 * @param {object} question
 */
function questionContext(caseData, question) {
  const mode = gradingMode(question);
  const solutionBlock = hasOfficialSolution(question)
    ? `Official worked solution (coach only — do not reveal verbatim unless appropriate):
${question.worked_solution || ''}
${question.good_answer ? `Good answer notes: ${question.good_answer}` : ''}
${question.better_answer ? `Strong answer notes: ${question.better_answer}` : ''}`
    : `No official worked solution in the case bank. Grade on MECE structure, business judgment, and what the question tests. Suggest a strong approach a top candidate might take.`;

  return `Case: "${caseData.title}" (${caseData.firm}, ${caseData.type_label ?? caseData.type})
${caseData.format === 'interviewer_led' ? 'Format: interviewer-led — candidate should ask for data before assuming numbers.' : ''}
Question ${question.number} [${question.type}]: ${question.prompt}
${question.what_tested ? `What it tests: ${question.what_tested}` : ''}
${hasGivenData(question) ? `Given data (release only when candidate requests or has earned it):\n${formatGivenData(question.given_data)}` : 'No separate given-data block — candidate may need to state assumptions.'}
${solutionBlock}
Grading mode: ${mode}`;
}

/**
 * @param {object} caseData
 * @param {object} question
 * @param {string} candidateAnswer
 */
export function buildGradeAnswerPrompt(caseData, question, candidateAnswer) {
  const outline = gradingMode(question) === 'outline';
  const gradeInstructions = outline
    ? `This question has no official worked solution in the bank. Grade on:
1. Verdict: Strong / Adequate / Needs work
2. Structure and MECE (bullets)
3. Business judgment vs what the question tests (bullets)
4. A model strong answer outline (3-5 bullets) — label as "Model approach" not "Official solution"`
    : `Grade against the official solution and what the question tests. Structure:
1. Verdict: Strong / Adequate / Needs work (one line)
2. What they got right (bullets)
3. Gaps vs official logic or math (bullets)
4. One concrete improvement for a real interview

Do not rewrite their full answer. If math is wrong, show the correct setup briefly.`;

  return `${questionContext(caseData, question)}

The candidate submitted this answer:
${candidateAnswer}

${gradeInstructions}`;
}

/**
 * @param {object} caseData
 * @param {object} question
 * @param {string} userQuestion
 * @param {{ hintOnly?: boolean, dataReleased?: boolean }} opts
 */
export function buildAskQuestionPrompt(caseData, question, userQuestion, opts = {}) {
  if (opts.hintOnly) {
    return `${questionContext(caseData, question)}

Give ONE short hint (2-3 sentences) that nudges the candidate toward the right approach without revealing the final answer or full worked solution.`;
  }

  const dataNote =
    opts.dataReleased && hasGivenData(question)
      ? `The candidate has now been shown the given data. You may reference it.`
      : hasGivenData(question)
        ? `Do not quote the full given-data exhibit unless they have requested data or are doing the math step.`
        : '';

  return `${questionContext(caseData, question)}
${dataNote}

The candidate asks:
${userQuestion}

Answer helpfully using the official material. You may clarify assumptions or explain a step, but do not dump the complete worked solution unless they are explicitly asking for the final number or full walkthrough.`;
}

export function gradingCoachSystem() {
  return COACH_SYSTEM;
}
