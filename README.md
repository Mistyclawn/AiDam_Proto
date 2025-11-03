# AiDam_Proto_basic

This repository contains a minimal prototype of a chat GUI connected to an LLM (OpenAI) via a small Express backend.

Structure

- `backend/`: Express server that proxies requests to OpenAI.
- `frontend/`: Vite + React simple chat UI.

Quick start

Backend

1. cd backend
2. npm install
3. Copy `.env.example` to `.env` and set `OPENAI_API_KEY`.
4. npm start

Frontend

1. cd frontend
2. npm install
3. npm run dev

The frontend expects the backend at the URL set in `VITE_API_URL` (default `http://localhost:3000`).

Notes

- This is a minimal prototype. Next steps: streaming responses, conversation storage, tests.
