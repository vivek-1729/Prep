import { dbRowToQuestion } from '@content/lib/theory-quiz-schema.js';
import { fetchTheoryQuizQuestions } from './db';
import { isSupabaseConfigured } from './supabase';

const BANK_SIZE = 10;
const snapshots = import.meta.glob('@content/generated/theory-quizzes/*.json', { eager: true });

function loadFromSnapshot(moduleId) {
  const key = Object.keys(snapshots).find((k) => k.endsWith(`/${moduleId}.json`));
  if (!key) return [];
  const data = snapshots[key].default ?? snapshots[key];
  if (data.moduleId && data.moduleId !== moduleId) {
    console.warn(`Quiz snapshot moduleId mismatch: ${key}`);
    return [];
  }
  return (data.questions ?? []).map((q) => ({ ...q }));
}

function isCompleteBank(questions) {
  return Array.isArray(questions) && questions.length === BANK_SIZE;
}

/**
 * Load exactly 10 questions for one theory module.
 * Prefers a complete local snapshot, then a complete DB bank.
 * @param {string} moduleId
 */
export async function loadTheoryQuizBank(moduleId) {
  const snapshot = loadFromSnapshot(moduleId);
  if (isCompleteBank(snapshot)) {
    return snapshot;
  }

  if (isSupabaseConfigured) {
    try {
      const rows = await fetchTheoryQuizQuestions(moduleId);
      if (isCompleteBank(rows)) {
        return rows;
      }
      if (rows.length > 0 && snapshot.length === 0) {
        console.warn(`Quiz bank for ${moduleId}: DB has ${rows.length}/10 — run npm run quiz:generate`);
        return rows;
      }
    } catch (e) {
      console.warn('theory quiz DB fetch failed', e);
    }
  }

  if (snapshot.length > 0) {
    console.warn(`Quiz bank for ${moduleId}: snapshot has ${snapshot.length}/10`);
    return snapshot;
  }

  return [];
}

export { BANK_SIZE };
