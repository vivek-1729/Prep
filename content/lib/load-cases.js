import { readFileSync, readdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { normalizeCase } from './normalize-case.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const contentRoot = join(__dirname, '..');

/**
 * @param {string} filename
 */
function loadJsonFile(filename) {
  const path = join(contentRoot, filename);
  const raw = JSON.parse(readFileSync(path, 'utf8'));
  if (Array.isArray(raw)) return raw;
  if (raw?.cases && Array.isArray(raw.cases)) return raw.cases;
  throw new Error(`${filename}: expected array or { cases: [] }`);
}

/**
 * Resolve source filenames from cases.sources.json + glob patterns.
 */
export function resolveCaseSourceFiles() {
  const manifestPath = join(contentRoot, 'cases.sources.json');
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const files = new Set(manifest.files ?? []);

  const patterns = manifest.patterns ?? ['*-cases.json'];
  const allFiles = readdirSync(contentRoot);
  for (const pattern of patterns) {
    const suffix = pattern.replace('*', '');
    for (const f of allFiles) {
      if (f.endsWith(suffix) && f.endsWith('.json')) files.add(f);
    }
  }

  return [...files].sort();
}

/**
 * Load and merge all case sources. Later files do not override earlier IDs (first wins).
 * @returns {ReturnType<typeof normalizeCase>[]}
 */
export function loadAllCases() {
  const sources = resolveCaseSourceFiles();
  const byId = new Map();
  const conflicts = [];

  for (const file of sources) {
    let entries;
    try {
      entries = loadJsonFile(file);
    } catch (e) {
      if (file === 'cases.json' && e.code === 'ENOENT') continue;
      console.warn(`Skipping ${file}: ${e.message}`);
      continue;
    }

    for (const raw of entries) {
      if (!raw?.id) continue;
      if (byId.has(raw.id)) {
        conflicts.push({ id: raw.id, file });
        continue;
      }
      byId.set(raw.id, normalizeCase(raw));
    }
  }

  if (conflicts.length) {
    console.warn(
      'Duplicate case IDs skipped:',
      conflicts.map((c) => `${c.id} (${c.file})`).join(', ')
    );
  }

  return [...byId.values()].sort((a, b) => {
    const firm = (a.firm ?? '').localeCompare(b.firm ?? '');
    if (firm !== 0) return firm;
    return (a.difficulty ?? 0) - (b.difficulty ?? 0);
  });
}
