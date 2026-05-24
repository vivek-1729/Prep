#!/usr/bin/env node
import { loadAllCases, resolveCaseSourceFiles } from '../content/lib/load-cases.js';

const cases = loadAllCases();
const sources = resolveCaseSourceFiles();

console.log('Case sources:', sources.join(', '));
console.log(`Valid cases: ${cases.length}\n`);

for (const c of cases) {
  console.log(
    `  ${c.id} — ${c.title} (${c.firm}, ${c.format}, ${c.questions.length} questions, ${c.exhibits.length} exhibits)`
  );
}
