import { handleVoiceStatusGet } from '../../lib/voice-handler.mjs';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  handleVoiceStatusGet(res);
}
