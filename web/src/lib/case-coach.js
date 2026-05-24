/**
 * Server-side case question coach — solutions never built on the client.
 */

async function parseError(response) {
  const err = await response.json().catch(() => ({ error: response.statusText }));
  throw new Error(err.error || 'Request failed');
}

async function readSseStream(response, onChunk) {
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

/**
 * @param {{ action: string, caseId: string, questionNumber: number, candidateAnswer?: string, userQuestion?: string, dataReleased?: boolean }} body
 * @param {(chunk: string) => void} onChunk
 */
export async function streamCaseCoach(body, onChunk) {
  const response = await fetch('/api/case-coach', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) await parseError(response);
  return readSseStream(response, onChunk);
}

/**
 * @param {string} caseId
 * @param {number} questionNumber
 */
export async function fetchGivenData(caseId, questionNumber) {
  const response = await fetch('/api/case-coach', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'release-data', caseId, questionNumber }),
  });
  if (!response.ok) await parseError(response);
  return response.json();
}

/**
 * @param {string} caseId
 * @param {number} questionNumber
 */
export async function fetchSolutionReveal(caseId, questionNumber) {
  const response = await fetch('/api/case-coach', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'reveal', caseId, questionNumber }),
  });
  if (!response.ok) await parseError(response);
  return response.json();
}
