import { THEORY_SECTIONS, FRAMEWORK_COUNT, FRAMEWORK_IDS } from '@content/theory/manifest.js';

const moduleFiles = import.meta.glob('@content/theory/*.json', { eager: true });

const LOADED = {};

for (const [path, mod] of Object.entries(moduleFiles)) {
  if (path.includes('_stub')) continue;
  const data = mod.default;
  if (data?.id) LOADED[data.id] = data;
}

const LABELS = Object.fromEntries(
  Object.values(THEORY_SECTIONS).flat().map((m) => [m.id, m.label])
);

export function getTheoryModule(id) {
  if (LOADED[id]) return LOADED[id];
  return {
    id,
    placeholder: true,
    tag: 'Theory',
    title: LABELS[id] ?? id,
    subtitle: `Add content/theory/${id}.json`,
    blocks: [],
  };
}

export function getAllTheoryModules() {
  return Object.values(LOADED);
}

export { THEORY_SECTIONS, FRAMEWORK_COUNT, FRAMEWORK_IDS };
