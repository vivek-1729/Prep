import { stripCaseForClient } from '@content/lib/strip-case.js';
import { normalizeCase, hydrateCase } from '@content/lib/normalize-case.js';

let publicCasesCache = null;

async function fetchPublicCasesFromApi() {
  const res = await fetch('/api/cases');
  if (!res.ok) throw new Error(`Failed to load cases: ${res.status}`);
  return res.json();
}

/** Fallback when API unavailable (e.g. static preview). Uses build output only — no solutions. */
async function loadGeneratedPublicCases() {
  try {
    const mod = await import('@content/generated/cases-public.json');
    return mod.default ?? mod;
  } catch {
    return [];
  }
}

/**
 * Client-safe cases (no worked solutions or given data in question objects).
 * @returns {Promise<ReturnType<typeof stripCaseForClient>[]>}
 */
export async function loadClientCases() {
  if (publicCasesCache) return publicCasesCache;

  try {
    publicCasesCache = await fetchPublicCasesFromApi();
    return publicCasesCache;
  } catch (e) {
    console.warn('API cases unavailable, using generated public snapshot', e);
  }

  publicCasesCache = await loadGeneratedPublicCases();
  return publicCasesCache;
}

/** @deprecated Use loadClientCases */
export function loadLocalCases() {
  return [];
}

/** @param {Record<string, unknown>} row */
export function hydrateCaseFromRow(row) {
  const full = row.case_data || row.questions ? hydrateCase(row) : normalizeCase(row);
  return stripCaseForClient(full);
}
