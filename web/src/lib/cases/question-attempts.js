import {
  fetchAllCaseQuestionAttempts,
  fetchCaseQuestionAttempts,
  upsertCaseQuestionAttempt,
} from '../db.js';
import { isSupabaseConfigured } from '../supabase.js';

const LEGACY_STORAGE_KEY = 'case-prep-question-attempts';
const MIGRATED_FLAG = 'case-prep-question-attempts-migrated';

function loadLegacyAll() {
  try {
    const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/** @returns {Record<string, { mode: string, at: string }>} */
function rowToAttemptMap(rows) {
  const map = {};
  for (const row of rows ?? []) {
    map[String(row.question_number)] = {
      mode: row.last_mode,
      at: row.updated_at ?? row.created_at,
    };
  }
  return map;
}

async function ensureLegacyMigrated() {
  if (!isSupabaseConfigured) return;
  try {
    if (localStorage.getItem(MIGRATED_FLAG)) return;
    const legacy = loadLegacyAll();
    for (const [caseId, questions] of Object.entries(legacy)) {
      for (const [qNum, meta] of Object.entries(questions)) {
        await upsertCaseQuestionAttempt({
          caseId,
          questionNumber: Number(qNum),
          mode: meta.mode ?? 'submit',
        });
      }
    }
    localStorage.setItem(MIGRATED_FLAG, '1');
    localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch (e) {
    console.warn('Legacy attempt migration skipped', e);
  }
}

/**
 * @param {string} caseId
 * @returns {Promise<Record<string, { mode: string, at: string }>>}
 */
export async function fetchCaseAttemptsMap(caseId) {
  await ensureLegacyMigrated();
  if (!isSupabaseConfigured) return loadLegacyForCase(caseId);
  const rows = await fetchCaseQuestionAttempts(caseId);
  return rowToAttemptMap(rows);
}

function loadLegacyForCase(caseId) {
  const all = loadLegacyAll();
  return all[String(caseId)] ?? {};
}

/**
 * @returns {Promise<Record<string, Record<string, { mode: string, at: string }>>>}
 */
export async function fetchAllCaseAttemptsGrouped() {
  await ensureLegacyMigrated();
  if (!isSupabaseConfigured) return loadLegacyAll();
  const rows = await fetchAllCaseQuestionAttempts();
  const grouped = {};
  for (const row of rows) {
    if (!grouped[row.case_id]) grouped[row.case_id] = {};
    grouped[row.case_id][String(row.question_number)] = {
      mode: row.last_mode,
      at: row.updated_at ?? row.created_at,
    };
  }
  return grouped;
}

/**
 * @param {string} caseId
 * @param {number} questionNumber
 * @param {{ mode: 'submit' | 'ask' | 'hint' }} meta
 */
export async function recordQuestionAttempt(caseId, questionNumber, meta) {
  if (isSupabaseConfigured) {
    await upsertCaseQuestionAttempt({
      caseId,
      questionNumber,
      mode: meta.mode,
    });
    return;
  }
  const all = loadLegacyAll();
  const key = String(caseId);
  if (!all[key]) all[key] = {};
  all[key][String(questionNumber)] = { ...meta, at: new Date().toISOString() };
  localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(all));
}

/**
 * @param {string} caseId
 * @returns {Record<string, { mode: string, at: string }>}
 */
export function getCaseAttempts(caseId) {
  return loadLegacyForCase(caseId);
}

/**
 * @param {string | null} caseId
 * @param {number} questionNumber
 * @param {Record<string, { mode: string, at: string }>} [attemptsMap]
 */
export function hasAttempted(caseId, questionNumber, attemptsMap) {
  const map = attemptsMap ?? (caseId ? getCaseAttempts(caseId) : {});
  return Boolean(map[String(questionNumber)]);
}
