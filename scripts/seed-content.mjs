#!/usr/bin/env node
/**
 * Seed content tables from content/*.json
 * Usage: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/seed-content.mjs
 */
import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { loadAllCases } from '../content/lib/load-cases.js';
import { caseToDbRow } from '../content/lib/normalize-case.js';
import { loadEnvFiles } from '../content/lib/load-env.js';

loadEnvFiles();

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const content = (file) => JSON.parse(readFileSync(join(root, 'content', file), 'utf8'));

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(url, key);

async function upsert(table, rows, mapRow) {
  if (!rows?.length) {
    console.log(`  skip ${table} (empty)`);
    return;
  }
  const data = rows.map(mapRow);
  const { error } = await supabase.from(table).upsert(data, { onConflict: 'id' });
  if (error) throw new Error(`${table}: ${error.message}`);
  console.log(`  ✓ ${table}: ${data.length} rows`);
}

async function main() {
  console.log('Seeding content…');

  const cases = loadAllCases();
  await upsert('cases', cases.map(caseToDbRow), (r) => r);

  await upsert('market_sizing_questions', content('market_sizing.json'), (r) => ({
    id: r.id,
    question: r.question,
    approach: r.approach ?? null,
    key_anchoring_facts: r.key_anchoring_facts ?? null,
  }));

  await upsert('framework_builder_prompts', content('framework_builder.json'), (r) => ({
    id: r.id,
    source: r.source ?? null,
    industry: r.industry ?? null,
    type: r.type ?? null,
    opening_prompt: r.opening_prompt,
  }));

  await upsert('case_math_problems', content('case_math.json'), (r) => ({
    id: r.id,
    type: r.type ?? null,
    prompt: r.prompt,
    given_data: r.given_data ?? null,
    correct_answer: r.correct_answer ?? null,
    worked_solution: r.worked_solution ?? null,
  }));

  await upsert('brainstorming_questions', content('brainstorming.json'), (r) => ({
    id: r.id,
    question: r.question,
    industry: r.industry ?? null,
    suggested_buckets: r.suggested_buckets ?? null,
  }));

  await upsert('written_cases', content('written_cases.json'), (r) => ({
    id: r.id,
    title: r.title,
    source: r.source ?? null,
    exhibit_text: r.exhibit_text ?? null,
    questions: r.questions ?? [],
    sample_answer: r.sample_answer ?? null,
  }));

  console.log('Done.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
