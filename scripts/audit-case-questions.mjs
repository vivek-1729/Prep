#!/usr/bin/env node
import { loadAllCases } from '../content/lib/load-cases.js';

const cases = loadAllCases();
let issues = 0;

console.log('Case question audit\n');

for (const c of cases) {
  const qs = c.questions ?? [];
  const withSolution = qs.filter(
    (q) => q.worked_solution || q.good_answer || q.better_answer
  ).length;
  const withData = qs.filter((q) => q.given_data).length;
  const missing = qs.filter(
    (q) => !q.worked_solution && !q.good_answer && !q.better_answer
  );

  console.log(`${c.id} (${c.title}): ${qs.length} questions, ${withSolution} with official/sample, ${withData} with data`);
  for (const q of missing) {
    console.log(`  ⚠ Q${q.number} [${q.type}] — outline-only (no worked_solution / sample answers)`);
    issues++;
  }
}

console.log(`\n${issues} outline-only question(s) across ${cases.length} cases.`);
process.exit(issues > 0 ? 0 : 0);
