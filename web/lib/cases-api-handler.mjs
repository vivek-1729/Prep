import { stripCaseForClient } from '../../content/lib/strip-case.js';
import { getAllCasesFull } from './case-store.mjs';

/**
 * @param {import('http').ServerResponse} res
 */
export function handleCasesGet(res) {
  const cases = [...getAllCasesFull().values()]
    .map(stripCaseForClient)
    .sort((a, b) => {
      const firm = (a.firm ?? '').localeCompare(b.firm ?? '');
      if (firm !== 0) return firm;
      return (a.difficulty ?? 0) - (b.difficulty ?? 0);
    });
  res.status(200).json(cases);
}
