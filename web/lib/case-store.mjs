import { loadAllCases } from '../../content/lib/load-cases.js';

/** @type {Map<string, import('../../content/lib/normalize-case.js').normalizeCase extends (...args: any) => infer R ? R : never>} */
let cache = null;

export function getAllCasesFull() {
  if (!cache) {
    cache = new Map();
    for (const c of loadAllCases()) {
      cache.set(c.id, c);
    }
  }
  return cache;
}

export function getCaseById(caseId) {
  const c = getAllCasesFull().get(caseId);
  if (!c) throw new Error(`Case not found: ${caseId}`);
  return c;
}

export function getQuestion(caseData, questionNumber) {
  const num = Number(questionNumber);
  const q = caseData.questions?.find((x) => x.number === num);
  if (!q) throw new Error(`Question ${questionNumber} not found`);
  return q;
}
