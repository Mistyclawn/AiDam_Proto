# AiDam_Proto_basic

This repository contains a minimal prototype of a chat GUI connected to an LLM (OpenAI) via a small Express backend.

Structure

- `backend/`: Express server that proxies requests to OpenAI.
- `frontend/`: Vite + React simple chat UI.

Quick start

Backend (Ollama default)

1. Ensure Ollama is running and a model is available (e.g., `gpt-oss:20b`, check with `ollama list`).
1. cd backend
1. npm install
1. Ensure `.env` contains:

```ini
PORT=3000
LOCAL_LLM_PROVIDER=ollama
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=gpt-oss:20b
```

1. npm start

Frontend

1. cd frontend
2. npm install
3. npm run dev

The frontend expects the backend at the URL set in `VITE_API_URL` (default `http://localhost:3000`).

Notes

- This is a minimal prototype. Next steps: streaming responses, conversation storage, tests.
- If you see garbled Korean text in PowerShell, switch the console to UTF-8 first:

```powershell
chcp 65001
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
```

The backend sets `Content-Type: application/json; charset=utf-8` to help clients render Unicode properly.
