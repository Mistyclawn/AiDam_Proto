require('dotenv').config();
const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());
// Ensure UTF-8 responses for proper Korean text handling in terminals/browsers
app.use((req, res, next) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  next();
});

const OPENAI_KEY = process.env.OPENAI_API_KEY;
const LOCAL_LLM_URL = process.env.LOCAL_LLM_URL; // e.g. http://localhost:8080/generate or an OpenAI-compatible endpoint
const LOCAL_LLM_OPENAI_COMPAT = process.env.LOCAL_LLM_OPENAI_COMPAT === 'true';
const LOCAL_LLM_API_KEY = process.env.LOCAL_LLM_API_KEY;
const LOCAL_LLM_PROVIDER = process.env.LOCAL_LLM_PROVIDER; // 'ollama' | undefined
const OLLAMA_HOST = process.env.OLAMA_HOST || process.env.OLLAMA_HOST || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3.1:8b';
const PORT = process.env.PORT || 3000;

app.get('/health', (req, res) => {
  res.json({
    ok: true,
    mode: LOCAL_LLM_PROVIDER === 'ollama' ? 'local-ollama' : (LOCAL_LLM_URL ? 'local' : 'openai'),
    provider: LOCAL_LLM_PROVIDER || (LOCAL_LLM_URL ? 'custom' : 'openai'),
  });
});

function extractReplyFromOpenAIResponse(data) {
  if (!data) return '';
  if (data.choices && data.choices[0] && data.choices[0].message) return data.choices[0].message.content;
  if (data.choices && data.choices[0] && data.choices[0].text) return data.choices[0].text;
  if (data.reply) return data.reply;
  if (typeof data === 'string') return data;
  return '';
}

app.post('/chat', async (req, res) => {
  const { messages, temperature, max_tokens } = req.body || {};
  if (!messages || !Array.isArray(messages)) return res.status(400).json({ error: 'messages must be an array' });

  try {
    // If Ollama is configured, use its native API (/api/chat)
    if (LOCAL_LLM_PROVIDER === 'ollama') {
      const options = {};
      if (typeof temperature === 'number') options.temperature = temperature;
      if (typeof max_tokens === 'number') options.num_predict = max_tokens;
      const resp = await fetch(`${OLLAMA_HOST.replace(/\/$/, '')}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: OLLAMA_MODEL,
          messages: messages.map(m => ({ role: m.role, content: m.content })),
          stream: false,
          ...(Object.keys(options).length ? { options } : {})
        })
      });

      if (!resp.ok) {
        const text = await resp.text();
        throw new Error(`Ollama error ${resp.status}: ${text}`);
      }

      const data = await resp.json();
      const reply = (data && data.message && data.message.content) ? data.message.content : extractReplyFromOpenAIResponse(data);
      return res.json({ reply, raw: data });
    }

    // If a LOCAL_LLM_URL is configured, prefer it. We try to be flexible about expected response shapes.
    if (LOCAL_LLM_URL) {
      const body = LOCAL_LLM_OPENAI_COMPAT
        ? { model: 'gpt-3.5-turbo', messages, max_tokens: 700 }
        : { messages, max_tokens: 700 };

      const headers = { 'Content-Type': 'application/json' };
      if (LOCAL_LLM_OPENAI_COMPAT && LOCAL_LLM_API_KEY) headers['Authorization'] = `Bearer ${LOCAL_LLM_API_KEY}`;

      const resp = await fetch(LOCAL_LLM_URL, {
        method: 'POST',
        headers,
        body: JSON.stringify(body)
      });

      const data = await resp.json();
      const reply = extractReplyFromOpenAIResponse(data);
      return res.json({ reply, raw: data });
    }

    if (!OPENAI_KEY) return res.status(500).json({ error: 'OPENAI_API_KEY not set' });

    const resp = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages,
        max_tokens: 700
      })
    });

    const data = await resp.json();
    const reply = extractReplyFromOpenAIResponse(data);
    res.json({ reply, raw: data });
  } catch (err) {
    console.error('chat error', err);
    res.status(500).json({ error: String(err) });
  }
});

app.listen(PORT, () => console.log(`Backend listening on http://localhost:${PORT}`));
