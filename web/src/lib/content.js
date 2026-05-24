import { fetchContentTable } from './db';
import { isSupabaseConfigured } from './supabase';
import { hydrateCaseFromRow, loadClientCases } from './cases/loader';

import localMarketSizing from '@content/market_sizing.json';
import localFrameworkBuilder from '@content/framework_builder.json';
import localCaseMath from '@content/case_math.json';
import localBrainstorming from '@content/brainstorming.json';

const FALLBACK = {
  market_sizing_questions: localMarketSizing,
  framework_builder_prompts: localFrameworkBuilder,
  case_math_problems: localCaseMath,
  brainstorming_questions: localBrainstorming,
};

/** Loads cases without solutions (API, Supabase strip, or generated snapshot). */
export async function loadCases() {
  try {
    const fromApi = await loadClientCases();
    if (fromApi.length > 0) return fromApi;
  } catch (e) {
    console.warn('Failed to load cases from API', e);
  }

  if (isSupabaseConfigured) {
    try {
      const rows = await fetchContentTable('cases');
      if (rows.length > 0) {
        return rows.map(hydrateCaseFromRow);
      }
    } catch (e) {
      console.warn('Failed to load cases from Supabase, using public snapshot', e);
    }
  }

  return loadClientCases();
}

export async function loadContentBank(table) {
  if (table === 'cases') return loadCases();

  if (!isSupabaseConfigured) return FALLBACK[table] ?? [];
  try {
    const rows = await fetchContentTable(table);
    if (rows.length > 0) return rows;
  } catch (e) {
    console.warn(`Failed to load ${table}, using local fallback`, e);
  }
  return FALLBACK[table] ?? [];
}
