/**
 * Full case interview — system prompt with solutions stays on the server.
 */

async function parseError(response) {
  const err = await response.json().catch(() => ({ error: response.statusText }));
  throw new Error(err.error || 'Interview request failed');
}

/**
 * @param {{ caseId: string, mode: 'guided' | 'free', messages: { role: string, content: string }[] }} opts
 * @param {(chunk: string) => void} onChunk
 */
export async function streamCaseInterview({ caseId, mode, messages }, onChunk) {
  const response = await fetch('/api/case-interview', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ caseId, mode, messages }),
  });
  if (!response.ok) await parseError(response);

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let text = '';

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
          text += data.text;
          onChunk(data.text);
        }
      } catch {
        /* skip */
      }
    }
  }
  return text;
}

export async function completeCaseInterview(opts) {
  return streamCaseInterview(opts, () => {});
}
