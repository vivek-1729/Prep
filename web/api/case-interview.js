import { handleCaseInterviewPost } from '../lib/case-interview-handler.mjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  try {
    await handleCaseInterviewPost(req.body, res);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Case interview request failed' });
  }
}
