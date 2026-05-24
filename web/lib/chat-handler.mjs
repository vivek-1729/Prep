import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const COACH_SYSTEM =
  'You are an expert MBB consulting coach. Be concise, structured, and direct. Use brief headers where helpful.';

function loadEnvFiles() {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
  for (const rel of ['.env.local', 'web/.env.local', '.env']) {
    const path = join(root, rel);
    try {
      const text = readFileSync(path, 'utf8');
      for (const line of text.split('\n')) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eq = trimmed.indexOf('=');
        if (eq <= 0) continue;
        const key = trimmed.slice(0, eq).trim();
        let val = trimmed.slice(eq + 1).trim();
        if (
          (val.startsWith('"') && val.endsWith('"')) ||
          (val.startsWith("'") && val.endsWith("'"))
        ) {
          val = val.slice(1, -1);
        }
        if (process.env[key] === undefined) process.env[key] = val;
      }
    } catch {
      /* missing file */
    }
  }
}

loadEnvFiles();

function getConfig() {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  return { apiKey, model };
}

function buildMessages(messages, system) {
  const sys = system || COACH_SYSTEM;
  return [{ role: 'system', content: sys }, ...messages];
}

/**
 * Stream OpenAI chat; writes unified SSE chunks: data: {"text":"..."}\n\n
 */
export async function streamOpenAIToResponse(messages, system, max_tokens, res) {
  const { apiKey, model } = getConfig();
  if (!apiKey) {
    res.status(500).json({ error: 'OPENAI_API_KEY is not configured' });
    return;
  }

  const upstream = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      max_tokens,
      messages: buildMessages(messages, system),
      stream: true,
    }),
  });

  if (!upstream.ok) {
    const err = await upstream.text();
    res.status(upstream.status).json({ error: err });
    return;
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const reader = upstream.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue;
      const payload = line.slice(6).trim();
      if (payload === '[DONE]') continue;
      try {
        const data = JSON.parse(payload);
        const text = data.choices?.[0]?.delta?.content;
        if (text) {
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      } catch {
        /* skip */
      }
    }
  }

  res.write('data: [DONE]\n\n');
  res.end();
}

export async function handleChatPost(body, res) {
  const { messages, system, max_tokens = 1000, stream = true } = body || {};

  if (!messages?.length) {
    res.status(400).json({ error: 'messages required' });
    return;
  }

  if (!stream) {
    const { apiKey, model } = getConfig();
    if (!apiKey) {
      res.status(500).json({ error: 'OPENAI_API_KEY is not configured' });
      return;
    }
    const upstream = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        max_tokens,
        messages: buildMessages(messages, system),
      }),
    });
    if (!upstream.ok) {
      const err = await upstream.text();
      res.status(upstream.status).json({ error: err });
      return;
    }
    const data = await upstream.json();
    const text = data.choices?.[0]?.message?.content ?? '';
    res.status(200).json({ content: [{ type: 'text', text }] });
    return;
  }

  await streamOpenAIToResponse(messages, system, max_tokens, res);
}
