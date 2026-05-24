#!/usr/bin/env node
import { readdirSync, readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { validateQuestionBank } from '../content/lib/theory-quiz-schema.js';

const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'content', 'generated', 'theory-quizzes');

let failed = false;
const files = readdirSync(outDir).filter((f) => f.endsWith('.json'));
if (!files.length) {
  console.warn('No generated quiz files in content/generated/theory-quizzes — run npm run quiz:generate');
  process.exit(0);
}

for (const file of files) {
  const data = JSON.parse(readFileSync(join(outDir, file), 'utf8'));
  const errors = validateQuestionBank(data.questions, data.moduleId);
  if (errors.length) {
    failed = true;
    console.error(`${file}:\n  ${errors.join('\n  ')}`);
  } else {
    console.log(`✓ ${file} (${data.questions.length} questions)`);
  }
}

process.exit(failed ? 1 : 0);
