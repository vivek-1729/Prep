import { buildInterviewSystemPrompt } from '../../content/lib/case-interview.js';
import { streamOpenAIToResponse } from './chat-handler.mjs';
import { getCaseById } from './case-store.mjs';

/**
 * @param {Record<string, unknown>} body
 * @param {import('http').ServerResponse} res
 */
export async function handleCaseInterviewPost(body, res) {
  const { caseId, mode, messages } = body ?? {};

  if (!caseId || !mode) {
    res.status(400).json({ error: 'caseId and mode required' });
    return;
  }
  if (!messages?.length) {
    res.status(400).json({ error: 'messages required' });
    return;
  }

  let caseData;
  try {
    caseData = getCaseById(String(caseId));
  } catch (e) {
    res.status(404).json({ error: e.message });
    return;
  }

  if (mode !== 'guided' && mode !== 'free') {
    res.status(400).json({ error: 'mode must be guided or free' });
    return;
  }

  const system = buildInterviewSystemPrompt(caseData, mode);
  await streamOpenAIToResponse(messages, system, 1200, res);
}
