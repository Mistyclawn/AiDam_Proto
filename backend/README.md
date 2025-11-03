# AiDam Backend

Minimal Express backend that proxies chat requests to OpenAI.

Setup

1. Copy `.env.example` to `.env` and set `OPENAI_API_KEY`.
2. Install dependencies: `npm install`.
3. Start: `npm start` (or `npm run dev` with `nodemon`).

API

POST /chat
  - body: { messages: [{role: 'user'|'assistant'|'system', content: '...'}] }
  - response: { reply: string, raw: object }
