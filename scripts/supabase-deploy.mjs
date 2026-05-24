#!/usr/bin/env node
/**
 * Full Supabase setup: migrations → verify → seed → (optional) edge function deploy
 *
 * Requires in .env.local (repo root):
 *   SUPABASE_ACCESS_TOKEN=sbp_...  (https://supabase.com/dashboard/account/tokens)
 *   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, OPENAI_API_KEY
 *
 * Or: SUPABASE_DB_PASSWORD instead of access token (Settings → Database)
 */
import { spawnSync } from 'child_process';
import { createClient } from '@supabase/supabase-js';
import { readdirSync, readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { loadEnvFiles, REPO_ROOT } from '../content/lib/load-env.js';

loadEnvFiles();

const PROJECT_REF = 'mpueuizlqynyjgbumdqu';
const MIGRATIONS_DIR = join(REPO_ROOT, 'supabase', 'migrations');

async function runSqlManagementApi(sql) {
  const token = process.env.SUPABASE_ACCESS_TOKEN;
  const res = await fetch(`https://api.supabase.com/v1/projects/${PROJECT_REF}/database/query`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query: sql }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Management API ${res.status}: ${err}`);
  }
  return res.json();
}

async function runSqlPg(sql) {
  const { default: pg } = await import('pg');
  const client = new pg.Client({
    host: `db.${PROJECT_REF}.supabase.co`,
    port: 5432,
    database: 'postgres',
    user: 'postgres',
    password: process.env.SUPABASE_DB_PASSWORD,
    ssl: { rejectUnauthorized: false },
  });
  await client.connect();
  try {
    await client.query(sql);
  } finally {
    await client.end();
  }
}

async function runSql(sql) {
  if (process.env.SUPABASE_ACCESS_TOKEN) return runSqlManagementApi(sql);
  if (process.env.SUPABASE_DB_PASSWORD) return runSqlPg(sql);
  throw new Error(
    'Add SUPABASE_ACCESS_TOKEN (dashboard → Account → Access Tokens) or SUPABASE_DB_PASSWORD to .env.local'
  );
}

async function applyMigrations() {
  const files = readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort();
  console.log(`\n1. Applying ${files.length} migrations…`);
  for (const file of files) {
    const sql = readFileSync(join(MIGRATIONS_DIR, file), 'utf8');
    process.stdout.write(`   ${file}… `);
    await runSql(sql);
    console.log('ok');
  }
}

async function verifyTables() {
  const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  for (const table of ['cases', 'theory_quiz_questions']) {
    const { error } = await sb.from(table).select('id').limit(1);
    if (error) throw new Error(`${table}: ${error.message}`);
  }
  console.log('   Tables verified (cases, theory_quiz_questions)');
}

function deployEdgeFunction() {
  const token = process.env.SUPABASE_ACCESS_TOKEN;
  if (!token) {
    console.log('\n3. Edge function — skipped (needs SUPABASE_ACCESS_TOKEN + supabase CLI login)');
    console.log('   Run manually after: supabase login');
    console.log('   supabase secrets set OPENAI_API_KEY=... --project-ref', PROJECT_REF);
    console.log('   supabase functions deploy ai-proxy --project-ref', PROJECT_REF);
    return;
  }

  console.log('\n3. Deploying ai-proxy edge function…');
  const env = { ...process.env, SUPABASE_ACCESS_TOKEN: token };

  for (const [name, key] of [
    ['OPENAI_API_KEY', 'OPENAI_API_KEY'],
    ['OPENAI_MODEL', 'OPENAI_MODEL'],
  ]) {
    const val = process.env[key] || (name === 'OPENAI_MODEL' ? 'gpt-4o-mini' : '');
    if (!val) continue;
    const r = spawnSync(
      'supabase',
      ['secrets', 'set', `${name}=${val}`, '--project-ref', PROJECT_REF],
      { env, stdio: 'inherit', cwd: REPO_ROOT }
    );
    if (r.status !== 0) {
      console.warn(`   Warning: secrets set ${name} failed (run supabase login?)`);
    }
  }

  const deploy = spawnSync(
    'supabase',
    ['functions', 'deploy', 'ai-proxy', '--project-ref', PROJECT_REF],
    { env, stdio: 'inherit', cwd: REPO_ROOT }
  );
  if (deploy.status === 0) console.log('   ✓ ai-proxy deployed');
  else console.warn('   Deploy failed — run: supabase login && supabase functions deploy ai-proxy');
}

function runSeed() {
  console.log('\n2. Seeding content…');
  const r = spawnSync('node', ['scripts/seed-content.mjs'], {
    cwd: REPO_ROOT,
    stdio: 'inherit',
    env: process.env,
  });
  if (r.status !== 0) throw new Error('seed failed');
}

async function main() {
  console.log('Supabase deploy for', PROJECT_REF);
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY?.startsWith('eyJ')) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY missing in .env.local');
  }

  await applyMigrations();
  await verifyTables();
  runSeed();
  deployEdgeFunction();

  console.log('\nDone. Start app: cd web && npm run dev');
  console.log('Optional: npm run quiz:generate -- --module profitability');
}

main().catch((e) => {
  console.error('\n' + e.message);
  process.exit(1);
});
