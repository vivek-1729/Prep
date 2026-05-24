/**
 * Canonical case shape used by the app, seed script, and AI prompts.
 * Source files (mckinsey-cases.json, bain-bcg-cases.json, etc.) normalize into this.
 */

const FORMAT_LABELS = {
  interviewer_led: 'Interviewer-led',
  candidate_led: 'Candidate-led',
};

const TYPE_LABELS = {
  profitability: 'Profitability',
  market_entry: 'Market Entry',
  market_sizing: 'Market Sizing',
  new_product_launch: 'New Product Launch',
  growth_strategy: 'Growth Strategy',
  operations: 'Operations',
  ma: 'M&A',
};

/** @param {unknown} value */
function asArray(value) {
  if (Array.isArray(value)) return value;
  if (value == null) return [];
  return [value];
}

/**
 * @param {Record<string, unknown>} q
 * @param {string} caseId
 */
function normalizeQuestion(q, caseId) {
  const number = q.number ?? q.id;
  return {
    number,
    type: q.type ?? 'qualitative_analysis',
    prompt: q.prompt ?? '',
    what_tested: q.what_tested ?? null,
    given_data: q.given_data ?? null,
    worked_solution: q.worked_solution ?? null,
    correct_answer: q.correct_answer ?? null,
    exhibit_description: q.exhibit_description ?? null,
    exhibit_url: q.exhibit_url ?? q.sample_framework?.exhibit_url ?? null,
    sample_framework: q.sample_framework ?? null,
    suggested_questions_to_ask: asArray(q.suggested_questions_to_ask),
    sample_hypotheses: asArray(q.sample_hypotheses),
    good_answer: q.good_answer ?? null,
    better_answer: q.better_answer ?? null,
    _key: `${caseId}-q${number}`,
  };
}

/**
 * @param {Array<ReturnType<typeof normalizeQuestion>>} questions
 * @param {string} caseId
 */
function deriveExhibits(questions, caseId) {
  const exhibits = [];
  for (const q of questions) {
    if (q.exhibit_url) {
      exhibits.push({
        id: `${caseId}-exhibit-q${q.number}`,
        question_number: q.number,
        title: `Exhibit — Question ${q.number}`,
        description: q.exhibit_description ?? null,
        url: q.exhibit_url,
      });
    }
    const frameworkUrl = q.sample_framework?.exhibit_url;
    if (frameworkUrl) {
      exhibits.push({
        id: `${caseId}-framework-exhibit-q${q.number}`,
        question_number: q.number,
        title: `Framework exhibit — Question ${q.number}`,
        description: 'Sample framework reference',
        url: frameworkUrl,
      });
    }
  }
  return exhibits;
}

/**
 * @param {Record<string, unknown>} raw
 */
export function normalizeCase(raw) {
  if (!raw?.id || !raw?.title) {
    throw new Error(`Case missing required id/title: ${JSON.stringify(raw?.id ?? raw)}`);
  }

  const questions = asArray(raw.questions).map((q) => normalizeQuestion(q, raw.id));
  const exhibits = deriveExhibits(questions, raw.id);

  const format = raw.format ?? 'candidate_led';
  const sampleAnswer =
    raw.sample_answer ??
    questions.find((q) => q.type === 'recommendation')?.better_answer ??
    questions.find((q) => q.type === 'recommendation')?.good_answer ??
    null;

  return {
    id: raw.id,
    title: raw.title,
    firm: raw.firm ?? null,
    source: raw.source ?? null,
    source_url: raw.source_url ?? null,
    type: raw.type ?? null,
    type_label: TYPE_LABELS[raw.type] ?? raw.type ?? null,
    secondary_type: raw.secondary_type ?? null,
    industry: raw.industry ?? null,
    difficulty: raw.difficulty ?? null,
    format,
    format_label: FORMAT_LABELS[format] ?? format,
    opening_prompt: raw.opening_prompt ?? null,
    framework_hint: raw.framework_hint ?? null,
    sample_answer: sampleAnswer,
    key_context: asArray(raw.key_context),
    key_themes: asArray(raw.key_themes),
    interviewer_notes: raw.interviewer_notes ?? null,
    questions,
    exhibits,
  };
}

/**
 * Rehydrate a DB row (indexed columns + case_data jsonb) into canonical case.
 * @param {Record<string, unknown>} row
 */
export function hydrateCase(row) {
  const data = row.case_data && typeof row.case_data === 'object' ? row.case_data : {};
  const merged = {
    ...data,
    id: row.id ?? data.id,
    title: row.title ?? data.title,
    firm: row.firm ?? data.firm,
    source: row.source ?? data.source,
    source_url: row.source_url ?? data.source_url,
    type: row.type ?? data.type,
    secondary_type: row.secondary_type ?? data.secondary_type,
    industry: row.industry ?? data.industry,
    difficulty: row.difficulty ?? data.difficulty,
    format: row.format ?? data.format,
    opening_prompt: row.opening_prompt ?? data.opening_prompt,
    framework_hint: row.framework_hint ?? data.framework_hint,
    sample_answer: row.sample_answer ?? data.sample_answer,
    exhibits: row.exhibits ?? data.exhibits,
    questions: data.questions ?? row.questions,
    key_context: data.key_context,
    key_themes: data.key_themes,
    interviewer_notes: data.interviewer_notes,
  };
  return normalizeCase(merged);
}

/**
 * Flatten case for Supabase seed (index columns + case_data payload).
 * @param {ReturnType<typeof normalizeCase>} c
 */
export function caseToDbRow(c) {
  return {
    id: c.id,
    title: c.title,
    firm: c.firm,
    source: c.source,
    source_url: c.source_url,
    type: c.type,
    secondary_type: c.secondary_type,
    industry: c.industry,
    difficulty: c.difficulty,
    format: c.format,
    opening_prompt: c.opening_prompt,
    framework_hint: c.framework_hint,
    sample_answer: c.sample_answer,
    exhibits: c.exhibits,
    case_data: {
      key_context: c.key_context,
      key_themes: c.key_themes,
      interviewer_notes: c.interviewer_notes,
      questions: c.questions,
      type_label: c.type_label,
      format_label: c.format_label,
    },
  };
}
