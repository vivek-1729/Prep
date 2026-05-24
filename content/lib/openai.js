import { loadEnvFiles } from './load-env.js';

loadEnvFiles();

export function getOpenAIConfig() {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  return { apiKey, model };
}

/**
 * @param {{ system: string, user: string, max_tokens?: number, json?: boolean }} opts
 */
export async function openaiChatCompletion({ system, user, max_tokens = 8000, json = false }) {
  const { apiKey, model } = getOpenAIConfig();
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not set (add to .env.local at repo root)');
  }

  const body = {
    model,
    max_tokens,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
  };
  if (json) body.response_format = { type: 'json_object' };

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI ${res.status}: ${err}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? '';
}

/**
 * Parse JSON from model text (handles optional markdown fences).
 * @param {string} text
 */
export function parseJsonFromModel(text) {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fenced ? fenced[1].trim() : trimmed;
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('No JSON object in model response');
  return JSON.parse(jsonMatch[0]);
}
