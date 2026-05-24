const DEFAULT_SYSTEM =
  'You are an expert MBB consulting coach. Be concise, structured, and direct. Use brief headers where helpful.';

/**
 * Coach / case AI via local or Vercel /api/chat (OpenAI). No login required.
 * @param {{ messages?: {role:string,content:string}[], prompt?: string, system?: string, max_tokens?: number }} opts
 * @param {(chunk: string) => void} onChunk
 */
export async function streamChat({ messages, prompt, system, max_tokens = 1000 }, onChunk) {
  const body = {
    messages: messages ?? [{ role: 'user', content: prompt }],
    system: system ?? DEFAULT_SYSTEM,
    max_tokens,
    stream: true,
  };

  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: response.statusText }));
    throw new Error(err.error || 'AI request failed');
  }

  const reader = response.body.getReader();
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
        if (data.text) {
          onChunk(data.text);
        } else if (data.type === 'content_block_delta' && data.delta?.text) {
          onChunk(data.delta.text);
        }
      } catch {
        /* skip */
      }
    }
  }
}

export async function completeChat(opts) {
  let text = '';
  await streamChat(opts, (c) => {
    text += c;
  });
  return text;
}
