#!/usr/bin/env node
import { mkdirSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { loadAllCases } from '../content/lib/load-cases.js';
import { stripCaseForClient } from '../content/lib/strip-case.js';

const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'content', 'generated');
mkdirSync(outDir, { recursive: true });

const stripped = loadAllCases().map(stripCaseForClient);
const outPath = join(outDir, 'cases-public.json');
writeFileSync(outPath, `${JSON.stringify(stripped, null, 2)}\n`);
console.log(`Wrote ${stripped.length} cases to ${outPath}`);
