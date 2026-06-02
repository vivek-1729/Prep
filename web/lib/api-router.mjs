import { handleCaseCoachPost } from './case-coach-handler.mjs';
import { handleCaseInterviewPost } from './case-interview-handler.mjs';
import { handleCasesGet } from './cases-api-handler.mjs';
import { handleChatPost } from './chat-handler.mjs';
import {
  handleVoiceStatusGet,
  handleVoiceSttPost,
  handleVoiceTtsPost,
} from './voice-handler.mjs';

/**
 * Vercel-style mock response for connect-style middleware.
 */
export function createMockResponse(res) {
  return {
    statusCode: 200,
    headers: {},
    setHeader(k, v) {
      this.headers[k.toLowerCase()] = v;
      res.setHeader(k, v);
    },
    status(code) {
      this.statusCode = code;
      res.statusCode = code;
      return this;
    },
    json(obj) {
      res.statusCode = this.statusCode;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(obj));
    },
    write(chunk) {
      res.write(chunk);
    },
    end(payload) {
      if (payload) res.write(payload);
      res.end();
    },
  };
}

/**
 * @param {string} url
 * @param {string} method
 * @param {unknown} body
 * @param {import('http').ServerResponse} res
 */
export async function dispatchApi(url, method, body, res) {
  const mockRes = createMockResponse(res);

  if (url === '/api/cases' && method === 'GET') {
    handleCasesGet(mockRes);
    return true;
  }

  if (url === '/api/chat' && method === 'POST') {
    await handleChatPost(body, mockRes);
    return true;
  }

  if (url === '/api/case-coach' && method === 'POST') {
    await handleCaseCoachPost(body, mockRes);
    return true;
  }

  if (url === '/api/case-interview' && method === 'POST') {
    await handleCaseInterviewPost(body, mockRes);
    return true;
  }

  if (url === '/api/voice/status' && method === 'GET') {
    handleVoiceStatusGet(mockRes);
    return true;
  }

  if (url === '/api/voice/stt' && method === 'POST') {
    await handleVoiceSttPost(body, mockRes);
    return true;
  }

  if (url === '/api/voice/tts' && method === 'POST') {
    await handleVoiceTtsPost(body, mockRes);
    return true;
  }

  return false;
}
