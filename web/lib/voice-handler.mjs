import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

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
      /* missing */
    }
  }
}

loadEnvFiles();

function getDeepgramKey() {
  return process.env.DEEPGRAM_API_KEY || '';
}

export function isVoiceConfigured() {
  return !!getDeepgramKey();
}

const STT_MODEL = process.env.DEEPGRAM_STT_MODEL || 'nova-2';
const TTS_MODEL = process.env.DEEPGRAM_TTS_MODEL || 'aura-2-thalia-en';

/**
 * @param {Buffer} audioBuffer
 * @param {string} mimeType
 */
export async function transcribeAudio(audioBuffer, mimeType = 'audio/webm') {
  const apiKey = getDeepgramKey();
  if (!apiKey) {
    throw new Error('DEEPGRAM_API_KEY is not configured');
  }
  if (!audioBuffer?.length) {
    throw new Error('No audio received');
  }

  const params = new URLSearchParams({
    model: STT_MODEL,
    smart_format: 'true',
    punctuate: 'true',
  });

  const upstream = await fetch(`https://api.deepgram.com/v1/listen?${params}`, {
    method: 'POST',
    headers: {
      Authorization: `Token ${apiKey}`,
      'Content-Type': mimeType,
    },
    body: audioBuffer,
  });

  if (!upstream.ok) {
    const err = await upstream.text();
    throw new Error(err || 'Speech recognition failed');
  }

  const data = await upstream.json();
  const text = data?.results?.channels?.[0]?.alternatives?.[0]?.transcript?.trim() ?? '';
  return { text };
}

/**
 * @param {string} text
 */
export async function synthesizeSpeech(text) {
  const apiKey = getDeepgramKey();
  if (!apiKey) {
    throw new Error('DEEPGRAM_API_KEY is not configured');
  }
  const trimmed = text?.trim();
  if (!trimmed) {
    throw new Error('No text to speak');
  }

  const params = new URLSearchParams({ model: TTS_MODEL });
  const upstream = await fetch(`https://api.deepgram.com/v1/speak?${params}`, {
    method: 'POST',
    headers: {
      Authorization: `Token ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text: trimmed }),
  });

  if (!upstream.ok) {
    const err = await upstream.text();
    throw new Error(err || 'Text-to-speech failed');
  }

  const buffer = Buffer.from(await upstream.arrayBuffer());
  const contentType = upstream.headers.get('content-type') || 'audio/mpeg';
  return { buffer, contentType };
}

export async function handleVoiceStatusGet(res) {
  res.status(200).json({ configured: isVoiceConfigured() });
}

export async function handleVoiceSttPost(body, res) {
  const { audio, mimeType = 'audio/webm' } = body || {};
  if (!audio || typeof audio !== 'string') {
    res.status(400).json({ error: 'audio (base64) required' });
    return;
  }
  try {
    const audioBuffer = Buffer.from(audio, 'base64');
    const result = await transcribeAudio(audioBuffer, mimeType);
    res.status(200).json(result);
  } catch (e) {
    res.status(500).json({ error: e.message || 'STT failed' });
  }
}

export async function handleVoiceTtsPost(body, res) {
  const { text } = body || {};
  if (!text || typeof text !== 'string') {
    res.status(400).json({ error: 'text required' });
    return;
  }
  try {
    const { buffer, contentType } = await synthesizeSpeech(text);
    res.status(200).json({
      audio: buffer.toString('base64'),
      contentType,
    });
  } catch (e) {
    res.status(500).json({ error: e.message || 'TTS failed' });
  }
}
