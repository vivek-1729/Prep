#!/usr/bin/env node
/** Report which theory modules have full 10-question quiz banks (snapshot + DB). */
import { createClient } from '@supabase/supabase-js';
import { readdirSync, readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { loadEnvFiles } from '../content/lib/load-env.js';

loadEnvFiles();

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const theoryDir = join(root, 'content', 'theory');
const outDir = join(root, 'content', 'generated', 'theory-quizzes');

const modules = readdirSync(theoryDir)
  .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
  .map((f) => JSON.parse(readFileSync(join(theoryDir, f), 'utf8')))
  .filter((m) => m.id && m.blocks?.length);

let dbCounts = {};
if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
  const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  const { data } = await sb.from('theory_quiz_questions').select('module_id').eq('active', true);
  for (const row of data ?? []) {
    dbCounts[row.module_id] = (dbCounts[row.module_id] || 0) + 1;
  }
}

const missing = [];
for (const m of modules) {
  let snap = 0;
  try {
    const snapPath = join(outDir, `${m.id}.json`);
    const d = JSON.parse(readFileSync(snapPath, 'utf8'));
    snap = d.questions?.length ?? 0;
  } catch {
    snap = 0;
  }
  const db = dbCounts[m.id] ?? 0;
  const ok = snap === 10 || db === 10;
  const status = ok ? '✓' : '✗';
  console.log(`${status} ${m.id.padEnd(22)} snapshot ${String(snap).padStart(2)}  db ${String(db).padStart(2)}`);
  if (!ok) missing.push(m.id);
}

if (missing.length) {
  console.log(`\nGenerate missing:\n  npm run quiz:generate\n(or per module: npm run quiz:generate -- --module ${missing[0]})`);
  process.exit(1);
}

console.log('\nAll modules have 10 questions (snapshot or DB).');
