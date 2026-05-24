import { handleChatPost } from '../lib/chat-handler.mjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    await handleChatPost(req.body, res);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Upstream request failed' });
  }
}
