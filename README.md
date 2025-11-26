# AiDam_Proto_basic

AI 대화 분석 및 보고서 생성 시스템 / AI Conversation Analysis & Report Generation System

## Features / 주요 기능

- 🤖 **로컬 Ollama 또는 OpenAI API 지원**: Choose between local Ollama server or OpenAI API
- 📊 **자동 대화 분석**: Automatic conversation analysis with sentiment, topics, and insights
- 📄 **마크다운 보고서 생성**: Professional Markdown reports with detailed analysis
- 💾 **보고서 저장 및 관리**: Save and manage multiple analysis reports
- 🎨 **모던 UI**: Clean, responsive dashboard with chat-style conversation view
- 🔄 **실시간 처리**: Real-time analysis and report generation

## Structure / 구조

- `backend/`: Express server for LLM integration and report generation
- `frontend/`: Vite + React dashboard UI
- `sample-conversations/`: Example conversation files

## Prerequisites / 사전 요구사항

- **Node.js** (v16+)
- **Ollama** (로컬 모델 사용 시) or **OpenAI API Key** (OpenAI 사용 시)

### Option 1: Ollama (로컬)
- Ollama 설치 및 실행
- 모델 다운로드 (예: `ollama pull gpt-oss:20b`)

### Option 2: OpenAI API
- OpenAI API 키 발급: https://platform.openai.com/api-keys

## Quick start / 빠른 시작

### Backend 설정

1. cd backend
2. npm install
3. `.env` 파일 설정:

**Option A: Ollama 사용 (로컬)**
```ini
LLM_PROVIDER=ollama
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=gpt-oss:20b
```

**Option B: OpenAI API 사용**
```ini
LLM_PROVIDER=openai
OPENAI_API_KEY=sk-your-api-key-here
OPENAI_MODEL=gpt-4
```

4. npm run agent

### Frontend 설정

1. cd frontend
2. npm install
3. npm run dev

Frontend는 `VITE_API_URL` 환경 변수의 백엔드 주소를 사용합니다 (기본값: `http://localhost:3000`).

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
