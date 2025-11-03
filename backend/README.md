# AiDam Backend

Minimal Express backend that proxies chat requests to an LLM.

Modes

- OpenAI (default): when `OPENAI_API_KEY` is set and `LOCAL_LLM_URL` is not configured, requests are sent to OpenAI's Chat Completions API.
- Local LLM (Custom): set `LOCAL_LLM_URL` in your `.env` to forward requests to a local LLM server. The backend is flexible about the local server's expected payload/response shape (see below).
- Local LLM (Ollama): set `LOCAL_LLM_PROVIDER=ollama` to use Ollama's native API (`/api/chat`). Configure `OLLAMA_HOST` and `OLLAMA_MODEL`.

Setup

1. Copy `.env.example` to `.env` and set values.
2. Install dependencies: `npm install`.
3. Start: `npm start` (or `npm run dev` with `nodemon`).

Local LLM notes

- If you run a local model server that accepts OpenAI-compatible chat completions (POST to `/v1/chat/completions`), set `LOCAL_LLM_OPENAI_COMPAT=true` and `LOCAL_LLM_URL` to the full endpoint (for example `http://localhost:8080/v1/chat/completions`). The backend will forward the OpenAI-style payload.
- If your local server accepts a simpler `{ messages, max_tokens }` payload and returns `{ reply: '...' }`, set `LOCAL_LLM_OPENAI_COMPAT=false` (or leave unset) and set `LOCAL_LLM_URL` to your server endpoint.
- If your local server requires an API key, set `LOCAL_LLM_API_KEY`.

Ollama notes

- Install Ollama and pull a model:
  - Windows: install the Ollama app, then open a terminal and run `ollama pull llama3.1:8b` (or another model you prefer). For large models (~20B+), ensure your GPU VRAM is sufficient.
  - Linux/macOS: follow instructions on https://ollama.com/ and run `ollama serve` then `ollama pull <model>`.
- Configure `.env`:

```
LOCAL_LLM_PROVIDER=ollama
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=llama3.1:8b
```

- The backend will call `POST ${OLLAMA_HOST}/api/chat` with `{ model, messages, stream:false }` and return the assistant reply.
- Note: The exact model name `openai/gpt-oss-20b` (used by vLLM) is not an Ollama library model. Choose a comparable 20B-class model that exists in Ollama's model library (e.g., `gemma2:27b-instruct`, `qwen2.5:32b-instruct`, or any available ~20B model on your system).

API

POST /chat
  - body: { messages: [{role: 'user'|'assistant'|'system', content: '...'}] }
  - response: { reply: string, raw: object }

GET /health
  - response: { ok: true, mode: 'local' | 'local-ollama' | 'openai', provider: 'openai' | 'custom' | 'ollama' }
