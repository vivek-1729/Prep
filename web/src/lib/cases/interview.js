/**
 * @param {object} caseCtx
 */
export function formatCaseMeta(caseCtx) {
  if (!caseCtx) return '';
  return [
    caseCtx.firm,
    caseCtx.format_label,
    caseCtx.type_label ?? caseCtx.type,
    caseCtx.industry,
    caseCtx.difficulty != null ? `★${caseCtx.difficulty}` : null,
  ]
    .filter(Boolean)
    .join(' · ');
}
