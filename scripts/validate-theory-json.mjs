#!/usr/bin/env node
import { readFileSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'content', 'theory');
let ok = 0;
for (const f of readdirSync(dir).filter((x) => x.endsWith('.json') && !x.startsWith('_'))) {
  try {
    JSON.parse(readFileSync(join(dir, f), 'utf8'));
    console.log('✓', f);
    ok++;
  } catch (e) {
    console.error('✗', f, e.message);
    process.exitCode = 1;
  }
}
console.log(`\n${ok} files OK`);
