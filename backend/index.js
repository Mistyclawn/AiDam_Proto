require('dotenv').config();
const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const OPENAI_KEY = process.env.OPENAI_API_KEY;
const PORT = process.env.PORT || 3000;

app.post('/chat', async (req, res) => {
  const { messages } = req.body || {};
  if (!OPENAI_KEY) return res.status(500).json({ error: 'OPENAI_API_KEY not set' });
  if (!messages || !Array.isArray(messages)) return res.status(400).json({ error: 'messages must be an array' });

  try {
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
    const reply = data.choices && data.choices[0] && data.choices[0].message ? data.choices[0].message.content : '';
    res.json({ reply, raw: data });
  } catch (err) {
    console.error('chat error', err);
    res.status(500).json({ error: String(err) });
  }
});

app.listen(PORT, () => console.log(`Backend listening on http://localhost:${PORT}`));
