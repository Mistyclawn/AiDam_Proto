# AiDam_Proto_basic

A minimal chat GUI prototype for LLM interaction powered by **Ollama** (local models) with streaming support.

## Features

- 🤖 **Local LLM via Ollama**: Use `gpt-oss:20b` or any Ollama model locally
- 💬 **Real-time Streaming**: SSE-based streaming for live responses (typewriter effect)
- 💾 **Multi-Session Management**: Create, switch, and manage multiple conversation sessions
- 📝 **Auto-Save**: All conversations saved to browser localStorage
- 🎨 **Modern UI**: Clean, responsive chat interface with sidebar navigation
- 🗑️ **Session Control**: Delete individual sessions or clear current conversation

## Structure

- `backend/`: Express server that proxies requests to Ollama.
- `frontend/`: Vite + React simple chat UI.

## Prerequisites

- **Node.js** (v16+)
- **Ollama** installed and running
- A model pulled in Ollama (e.g., `gpt-oss:20b`)

## Quick start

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

## Usage

### Creating Sessions

- Click **➕** in the sidebar to create a new conversation
- Sessions are automatically titled from the first message
- Each session maintains its own conversation history

### Switching Sessions

- Click the **☰** menu button to toggle the sidebar
- Click any session to switch to it
- Active session is highlighted in blue

### Managing Sessions

- **Delete Session**: Click 🗑️ next to a session in the sidebar
- **Delete Current Chat**: Click 🗑️ in the header
- All data persists in browser localStorage

### Streaming

- Messages stream in real-time (typewriter effect)
- Controlled by `stream: true` in the `/chat` request

## Architecture

### Backend (`backend/index.js`)

- **Endpoints**:
  - `GET /health` — Returns provider status
  - `POST /chat` — Accepts `{ messages, temperature, max_tokens, stream }` and forwards to Ollama
- **Streaming**: When `stream: true`, backend pipes Ollama's streaming response as SSE
- **UTF-8 Headers**: Ensures proper Korean/Unicode rendering

### Frontend (`frontend/src/`)

- **App.jsx**: Main chat component with multi-session state management
- **styles.css**: Responsive UI with sidebar, animations, and mobile support
- **Storage**: Sessions stored as JSON array in `localStorage` under `aidam_sessions`

## Configuration

### Backend Environment Variables (`.env`)

```ini
PORT=3000
LOCAL_LLM_PROVIDER=ollama
OLLAMA_HOST=http://localhost:11434
# Choose your model:
# - gpt-oss:20b (standard with safety filters)
# - gpt-oss-uncensored:20b (customized without filters)
# - dolphin-mixtral:8x7b (naturally uncensored)
OLLAMA_MODEL=gpt-oss-uncensored:20b
```

### Creating Custom Models

See [CUSTOMIZATION.md](CUSTOMIZATION.md) for detailed instructions on:
- Removing safety filters with Modelfile
- Switching to uncensored models (Dolphin, WizardLM, etc.)
- Fine-tuning for complete control

Quick start for uncensored model:

```powershell
# Create custom model
ollama create gpt-oss-uncensored:20b -f Modelfile.uncensored

# Update .env
# OLLAMA_MODEL=gpt-oss-uncensored:20b

# Restart backend
cd backend
npm start
```

### Frontend Environment Variables (`.env`)

```ini
VITE_API_URL=http://localhost:3000
```

## Testing

Run the backend test script:

```powershell
cd backend
node test-chat.js
```

## Notes

- **Korean Text Encoding**: Backend sets `Content-Type: application/json; charset=utf-8`. If PowerShell shows garbled text:

```powershell
chcp 65001
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
```

- **Model Selection**: The exact model name `gpt-oss:20b` must exist in your Ollama installation. Check with `ollama list`.
- **Session Storage**: All sessions are stored client-side. Clearing browser data will reset conversations.
- **Streaming**: Can be disabled by setting `stream: false` in the frontend request.

## Development

### Backend

```powershell
cd backend
npm install
npm start
```

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

## License

MIT
