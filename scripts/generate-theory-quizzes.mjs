#!/usr/bin/env node
/**
 * Generate 10 quiz questions per theory module via OpenAI, upsert to Supabase,
 * and write offline snapshots to content/generated/theory-quizzes/{moduleId}.json
 *
 * Usage:
 *   npm run quiz:generate -- --module profitability
 *   npm run quiz:generate
 *
 * Reads OPENAI_API_KEY from .env.local at repo root (or web/.env.local).
 */
import { createClient } from '@supabase/supabase-js';
import { createHash } from 'crypto';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { loadEnvFiles } from '../content/lib/load-env.js';
import { getOpenAIConfig, openaiChatCompletion, parseJsonFromModel } from '../content/lib/openai.js';
import {
  questionToDbRow,
  theoryContentHash,
  theoryForGenerationPrompt,
  validateQuestionBank,
} from '../content/lib/theory-quiz-schema.js';

loadEnvFiles();

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const theoryDir = join(root, 'content', 'theory');
const outDir = join(root, 'content', 'generated', 'theory-quizzes');

function parseArgs() {
  const args = process.argv.slice(2);
  const moduleIdx = args.indexOf('--module');
  const all = args.includes('--all');
  const moduleId = moduleIdx >= 0 ? args[moduleIdx + 1] : null;
  return { all, moduleId };
}

function listTheoryModules() {
  return readdirSync(theoryDir)
    .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
    .map((f) => JSON.parse(readFileSync(join(theoryDir, f), 'utf8')))
    .filter((m) => m.id && Array.isArray(m.blocks) && m.blocks.length > 0);
}

function batchId(theory) {
  const hash = createHash('sha256')
    .update(JSON.stringify(theory.blocks))
    .digest('hex')
    .slice(0, 10);
  return `${theory.id}-${hash}`;
}

const GENERATION_SYSTEM = `You create MBB consulting interview quiz questions grounded ONLY in the provided theory module.
Return a single JSON object: { "questions": [ ...exactly 10 items... ] }
No markdown, no commentary outside JSON.

Each question:
- id: MUST use this exact moduleId prefix: "{moduleId}-mcq-01" … "{moduleId}-short-04" (6 mcq 01-06, 4 short 01-04). Never reuse ids or prompts from other modules.
- type: "mcq" | "short_answer"
- kind: "recall" | "application"
- difficulty: 1-3
- prompt: string

MCQ (exactly 6 total: 3 recall, 3 application):
- options: array of exactly 4 distinct strings
- correctIndex: 0-3
- explanation: 1-2 sentences

short_answer (exactly 4 total, all application):
- rubric: array of 3-5 grading criteria strings
- sampleAnswer: model answer (3-5 sentences)

Rules:
- Questions must be answerable from the theory content only
- Plausible distractors for MCQ; no trick questions
- Short prompts test applying the framework in mini-scenarios`;

async function callOpenAI(moduleId, theory) {
  const context = theoryForGenerationPrompt(theory);
  const user = `moduleId: ${moduleId}

Theory module:
${JSON.stringify(context, null, 2)}

Generate the question bank JSON.`;

  const text = await openaiChatCompletion({
    system: GENERATION_SYSTEM.replaceAll('{moduleId}', moduleId),
    user,
    max_tokens: 8000,
    json: true,
  });
  return parseJsonFromModel(text);
}

async function upsertModule(supabase, theory, questions, batch, hash) {
  const moduleId = theory.id;
  const rows = questions.map((q) => questionToDbRow(q, moduleId, batch, hash));

  await supabase.from('theory_quiz_questions').update({ active: false }).eq('module_id', moduleId);

  const { error } = await supabase.from('theory_quiz_questions').upsert(rows, { onConflict: 'id' });
  if (error) throw new Error(`DB upsert ${moduleId}: ${error.message}`);
}

function writeSnapshot(theory, questions, batch, hash) {
  mkdirSync(outDir, { recursive: true });
  const payload = {
    moduleId: theory.id,
    moduleTitle: theory.title,
    generationBatch: batch,
    theoryContentHash: hash,
    generatedAt: new Date().toISOString(),
    questions,
  };
  writeFileSync(join(outDir, `${theory.id}.json`), `${JSON.stringify(payload, null, 2)}\n`);
}

async function generateOne(theory, supabase) {
  const moduleId = theory.id;
  console.log(`→ ${moduleId} (${theory.title})`);

  const { questions } = await callOpenAI(moduleId, theory);
  const errors = validateQuestionBank(questions, moduleId);
  if (errors.length) {
    console.error(errors.join('\n'));
    throw new Error(`Validation failed for ${moduleId}`);
  }

  const batch = batchId(theory);
  const hash = theoryContentHash(theory);
  writeSnapshot(theory, questions, batch, hash);

  if (supabase) {
    await upsertModule(supabase, theory, questions, batch, hash);
    console.log(`  ✓ DB + snapshot (${questions.length} questions, batch ${batch})`);
  } else {
    console.log(`  ✓ snapshot only (${questions.length} questions)`);
  }
}

async function main() {
  const { all, moduleId } = parseArgs();
  const { apiKey, model } = getOpenAIConfig();
  if (!apiKey) {
    console.error('Set OPENAI_API_KEY in .env.local (repo root or web/)');
    process.exit(1);
  }
  console.log(`Using OpenAI model: ${model}`);

  const modules = listTheoryModules();
  let targets = modules;
  if (moduleId) {
    targets = modules.filter((m) => m.id === moduleId);
    if (!targets.length) {
      console.error(`No theory module with id "${moduleId}" and blocks`);
      process.exit(1);
    }
  } else if (!all) {
    console.error('Pass --module <id> or use npm run quiz:generate (runs --all)');
    process.exit(1);
  }

  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabase = url && serviceKey ? createClient(url, serviceKey) : null;
  if (!supabase) {
    console.warn('No Supabase credentials — writing snapshots only');
  }

  console.log(`Generating quizzes for ${targets.length} module(s)…`);
  for (const theory of targets) {
    await generateOne(theory, supabase);
  }
  console.log('Done.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
