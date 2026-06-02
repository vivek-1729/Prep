async function parseError(response) {
  const err = await response.json().catch(() => ({ error: response.statusText }));
  throw new Error(err.error || 'Voice request failed');
}

export async function fetchVoiceStatus() {
  const response = await fetch('/api/voice/status');
  if (!response.ok) return { configured: false };
  return response.json();
}

/**
 * @param {Blob} blob
 */
export async function transcribeBlob(blob) {
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  const audio = btoa(binary);

  const response = await fetch('/api/voice/stt', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ audio, mimeType: blob.type || 'audio/webm' }),
  });
  if (!response.ok) await parseError(response);
  const data = await response.json();
  return data.text ?? '';
}

/**
 * @param {string} text
 * @returns {Promise<Blob>}
 */
export async function synthesizeText(text) {
  const response = await fetch('/api/voice/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  if (!response.ok) await parseError(response);
  const { audio, contentType } = await response.json();
  const binary = atob(audio);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: contentType || 'audio/mpeg' });
}

/**
 * @param {string} text
 * @returns {Promise<HTMLAudioElement>}
 */
export async function playSpeech(text) {
  const blob = await synthesizeText(text);
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  await new Promise((resolve, reject) => {
    audio.onended = () => {
      URL.revokeObjectURL(url);
      resolve();
    };
    audio.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Playback failed'));
    };
    audio.play().catch(reject);
  });
  return audio;
}
