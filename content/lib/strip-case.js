/**
 * Remove spoiler fields before cases are sent to the browser.
 * @param {Record<string, unknown>} q
 */
export function stripQuestionForClient(q) {
  const hasOfficial = Boolean(
    q.worked_solution?.trim?.() ||
      q.worked_solution ||
      q.good_answer?.trim?.() ||
      q.good_answer ||
      q.better_answer?.trim?.() ||
      q.better_answer
  );
  return {
    number: q.number,
    type: q.type,
    prompt: q.prompt,
    what_tested: q.what_tested ?? null,
    exhibit_description: q.exhibit_description ?? null,
    exhibit_url: q.exhibit_url ?? null,
    sample_framework: q.sample_framework?.exhibit_url
      ? { exhibit_url: q.sample_framework.exhibit_url }
      : null,
    suggested_questions_to_ask: q.suggested_questions_to_ask ?? [],
    sample_hypotheses: q.sample_hypotheses ?? [],
    correct_answer: null,
    _key: q._key,
    has_official_solution: hasOfficial,
    has_given_data: Boolean(q.given_data),
  };
}

/**
 * @param {import('./normalize-case.js').normalizeCase extends (...args: any) => infer R ? R : never} c
 */
export function stripCaseForClient(c) {
  return {
    id: c.id,
    title: c.title,
    firm: c.firm,
    source: c.source,
    source_url: c.source_url,
    type: c.type,
    type_label: c.type_label,
    secondary_type: c.secondary_type,
    industry: c.industry,
    difficulty: c.difficulty,
    format: c.format,
    format_label: c.format_label,
    opening_prompt: c.opening_prompt,
    key_themes: c.key_themes ?? [],
    questions: (c.questions ?? []).map(stripQuestionForClient),
    exhibits: c.exhibits ?? [],
  };
}
