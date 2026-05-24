/** Collapsibles default expanded; only collapse when explicitly flagged in content. */

export function isBlockCollapsedByDefault(block) {
  if (block?.defaultOpen === false || block?.collapsed === true) return true;
  return false;
}

export function collapseHintForTitle(title) {
  if (/mini walkthrough/i.test(title)) return 'Sample walkthrough';
  if (/common mistakes|interviewer probes|practice prompts/i.test(title)) return 'Reference';
  if (/what good sounds like|scripts/i.test(title)) return 'Example phrases';
  if (/pro tip/i.test(title)) return 'Tip';
  if (/quant|math hooks/i.test(title)) return 'Formula reference';
  if (/framework hint/i.test(title)) return 'Coach spoiler';
  return 'Click to collapse';
}
