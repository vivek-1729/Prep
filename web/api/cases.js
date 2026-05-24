import { handleCasesGet } from '../lib/cases-api-handler.mjs';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  try {
    handleCasesGet(res);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to load cases' });
  }
}
