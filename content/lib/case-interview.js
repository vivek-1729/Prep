/**
 * Server-side interview system prompts (includes full question bank + solutions).
 * @param {object} caseCtx
 * @param {'guided' | 'free'} mode
 */
export function buildInterviewSystemPrompt(caseCtx, mode) {
  if (!caseCtx) {
    return mode === 'guided'
      ? 'You are an MBB case interviewer running a guided case. Guide clarifying questions → structure → analysis → synthesis.'
      : 'You are a senior MBB interviewer. Present a realistic case and respond naturally. Debrief at the end.';
  }

  const questionsBlock = (caseCtx.questions ?? [])
    .map((q) => {
      const parts = [
        `Q${q.number} [${q.type}]: ${q.prompt}`,
        q.what_tested ? `Tests: ${q.what_tested}` : null,
        q.given_data
          ? `Data (release when appropriate): ${typeof q.given_data === 'string' ? q.given_data : JSON.stringify(q.given_data)}`
          : null,
        q.worked_solution ? `Internal solution (do not reveal outright): ${q.worked_solution}` : null,
        q.exhibit_url ? `Exhibit available: ${q.exhibit_description ?? 'see exhibit'} — URL: ${q.exhibit_url}` : null,
      ].filter(Boolean);
      return parts.join('\n');
    })
    .join('\n\n');

  const contextBlock = (caseCtx.key_context ?? []).map((c) => `- ${c}`).join('\n');

  const formatRules =
    caseCtx.format === 'interviewer_led'
      ? `FORMAT: Interviewer-led (${caseCtx.firm}). You control pacing. Present the opening, then probe. Release data/exhibits only when the candidate asks or when the script reaches that question. Do not dump all information at once.`
      : `FORMAT: Candidate-led (${caseCtx.firm}). Let the candidate drive structure. Answer clarifying questions with facts from the case bank. Push back gently when structure is weak.`;

  const modeRules =
    mode === 'guided'
      ? `MODE: Guided practice. Coach the candidate through clarifying questions → framework → analysis → recommendation. After each stage, give a short nudge before moving on. Work through the question bank in order when relevant.`
      : `MODE: Full interview simulation. Stay in character as the interviewer until the candidate closes, then break character with structured debrief (strengths, gaps, specificity, math/structure).`;

  return [
    `You are conducting a case interview: "${caseCtx.title}" (${caseCtx.firm}, ${caseCtx.type_label ?? caseCtx.type}).`,
    formatRules,
    modeRules,
    caseCtx.interviewer_notes ? `INTERVIEWER NOTES: ${caseCtx.interviewer_notes}` : null,
    `OPENING PROMPT (use this to start): ${caseCtx.opening_prompt}`,
    contextBlock ? `BACKGROUND (internal — reveal gradually):\n${contextBlock}` : null,
    caseCtx.framework_hint ? `FRAMEWORK HINT (coach only, do not read verbatim): ${caseCtx.framework_hint}` : null,
    questionsBlock ? `QUESTION BANK:\n${questionsBlock}` : null,
  ]
    .filter(Boolean)
    .join('\n\n');
}
