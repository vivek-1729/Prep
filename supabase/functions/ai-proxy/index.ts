const COACH_SYSTEM =
  'You are an expert MBB consulting coach. Be concise, structured, and direct. Use brief headers where helpful.';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function buildMessages(messages: { role: string; content: string }[], system?: string) {
  return [{ role: 'system', content: system ?? COACH_SYSTEM }, ...messages];
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // App uses /api/chat without login; this proxy is optional for future use.
  const apiKey = Deno.env.get('OPENAI_API_KEY');
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'OPENAI_API_KEY not configured' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const model = Deno.env.get('OPENAI_MODEL') ?? 'gpt-4o-mini';
  const { messages, system, max_tokens = 1000, stream = true } = await req.json();

  if (!messages?.length) {
    return new Response(JSON.stringify({ error: 'messages required' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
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
      stream: !!stream,
    }),
  });

  if (!upstream.ok) {
    const err = await upstream.text();
    return new Response(JSON.stringify({ error: err }), {
      status: upstream.status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  if (!stream) {
    const data = await upstream.json();
    const text = data.choices?.[0]?.message?.content ?? '';
    return new Response(JSON.stringify({ content: [{ type: 'text', text }] }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const reader = upstream.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  const streamBody = new ReadableStream({
    async start(controller) {
      const enc = new TextEncoder();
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
              controller.enqueue(enc.encode(`data: ${JSON.stringify({ text })}\n\n`));
            }
          } catch {
            /* skip */
          }
        }
      }
      controller.enqueue(enc.encode('data: [DONE]\n\n'));
      controller.close();
    },
  });

  return new Response(streamBody, {
    headers: {
      ...corsHeaders,
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
});
