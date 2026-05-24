/** @typedef {'mcq' | 'short_answer'} QuizType */
/** @typedef {'recall' | 'application'} QuizKind */

/**
 * @param {unknown} q
 * @param {string} moduleId
 * @param {number} index
 */
export function validateQuestion(q, moduleId, index = 0) {
  const errors = [];
  if (!q || typeof q !== 'object') {
    return ['question must be an object'];
  }

  const prefix = `${moduleId}[${index}]`;
  if (!q.id || typeof q.id !== 'string') errors.push(`${prefix}: id required`);
  if (q.id && !q.id.startsWith(`${moduleId}-`)) {
    errors.push(`${prefix}: id must start with "${moduleId}-" (got ${q.id})`);
  }
  if (q.type !== 'mcq' && q.type !== 'short_answer') errors.push(`${prefix}: invalid type`);
  if (q.kind !== 'recall' && q.kind !== 'application') errors.push(`${prefix}: invalid kind`);
  if (!q.prompt || typeof q.prompt !== 'string') errors.push(`${prefix}: prompt required`);

  if (q.type === 'mcq') {
    if (!Array.isArray(q.options) || q.options.length !== 4) {
      errors.push(`${prefix}: mcq needs exactly 4 options`);
    }
    if (typeof q.correctIndex !== 'number' || q.correctIndex < 0 || q.correctIndex > 3) {
      errors.push(`${prefix}: correctIndex must be 0-3`);
    }
    if (!q.explanation) errors.push(`${prefix}: explanation required for mcq`);
  }

  if (q.type === 'short_answer') {
    if (!Array.isArray(q.rubric) || q.rubric.length < 2) {
      errors.push(`${prefix}: rubric needs at least 2 items`);
    }
    if (!q.sampleAnswer) errors.push(`${prefix}: sampleAnswer required`);
  }

  return errors;
}

/**
 * @param {object[]} questions
 * @param {string} moduleId
 */
export function validateQuestionBank(questions, moduleId) {
  const errors = [];
  if (!Array.isArray(questions) || questions.length !== 10) {
    errors.push(`${moduleId}: expected exactly 10 questions, got ${questions?.length ?? 0}`);
  }
  const ids = new Set();
  for (let i = 0; i < (questions?.length ?? 0); i++) {
    const q = questions[i];
    errors.push(...validateQuestion(q, moduleId, i));
    if (q?.id) {
      if (ids.has(q.id)) errors.push(`${moduleId}: duplicate id ${q.id}`);
      ids.add(q.id);
    }
  }
  const mcq = questions?.filter((q) => q.type === 'mcq').length ?? 0;
  const short = questions?.filter((q) => q.type === 'short_answer').length ?? 0;
  if (questions?.length === 10 && (mcq !== 6 || short !== 4)) {
    errors.push(`${moduleId}: expected 6 mcq + 4 short_answer, got ${mcq} mcq + ${short} short`);
  }
  return errors;
}

/**
 * @param {object} q
 * @param {string} moduleId
 * @param {string} batch
 * @param {string} theoryHash
 */
export function questionToDbRow(q, moduleId, batch, theoryHash) {
  return {
    id: q.id,
    module_id: moduleId,
    generation_batch: batch,
    type: q.type,
    kind: q.kind,
    difficulty: q.difficulty ?? 2,
    prompt: q.prompt,
    options: q.type === 'mcq' ? q.options : null,
    correct_index: q.type === 'mcq' ? q.correctIndex : null,
    explanation: q.type === 'mcq' ? q.explanation : null,
    rubric: q.type === 'short_answer' ? q.rubric : null,
    sample_answer: q.type === 'short_answer' ? q.sampleAnswer : null,
    theory_content_hash: theoryHash,
    active: true,
  };
}

/**
 * @param {object} row
 */
export function dbRowToQuestion(row) {
  return {
    id: row.id,
    type: row.type,
    kind: row.kind,
    difficulty: row.difficulty,
    prompt: row.prompt,
    options: row.options,
    correctIndex: row.correct_index,
    explanation: row.explanation,
    rubric: row.rubric,
    sampleAnswer: row.sample_answer,
  };
}

/**
 * @param {object} theory
 */
export function theoryContentHash(theory) {
  const payload = JSON.stringify({
    id: theory.id,
    title: theory.title,
    blocks: theory.blocks,
  });
  let h = 0;
  for (let i = 0; i < payload.length; i++) {
    h = (h * 31 + payload.charCodeAt(i)) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

/**
 * @param {object} theory
 */
export function theoryForGenerationPrompt(theory) {
  const blocks = (theory.blocks ?? []).map((b) => {
    const slice = (text, max = 400) =>
      typeof text === 'string' && text.length > max ? `${text.slice(0, max)}…` : text;
    const base = { title: b.title, type: b.type };
    if (b.body) return { ...base, body: slice(b.body) };
    if (b.items) return { ...base, items: b.items.slice(0, 8) };
    if (b.steps) return { ...base, steps: b.steps.slice(0, 8) };
    if (b.nodes) return { ...base, nodes: b.nodes };
    if (b.left && b.right) return { ...base, left: slice(b.left, 200), right: slice(b.right, 200) };
    return base;
  });
  return {
    id: theory.id,
    title: theory.title,
    subtitle: theory.subtitle,
    blocks,
  };
}
