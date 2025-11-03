# AiDam_Proto_basic

스트리밍을 지원하는 **Ollama**(로컬 모델) 기반의 LLM 상호작용을 위한 최소한의 채팅 GUI 프로토타입입니다.

## 기능

- 🤖 **Ollama를 통한 로컬 LLM**: `gpt-oss:20b` 또는 모든 Ollama 모델을 로컬에서 사용
- 💬 **실시간 스트리밍**: SSE 기반 스트리밍으로 실시간 응답 (타자기 효과)
- 💾 **다중 세션 관리**: 여러 대화 세션을 생성, 전환 및 관리
- 📝 **자동 저장**: 모든 대화는 브라우저 localStorage에 저장됩니다.
- 🎨 **모던 UI**: 사이드바 탐색 기능이 있는 깔끔하고 반응성이 뛰어난 채팅 인터페이스
- 🗑️ **세션 제어**: 개별 세션을 삭제하거나 현재 대화 지우기

## 구조

- `backend/`: Ollama로 요청을 프록시하는 Express 서버.
- `frontend/`: Vite + React 간단한 채팅 UI.

## 사전 요구 사항

- **Node.js** (v16+)
- **Ollama** 설치 및 실행
- Ollama에 모델이 pull되어 있어야 함 (예: `gpt-oss:20b`)

## 빠른 시작

### 백엔드 (Ollama 기본값)

1. Ollama가 실행 중이고 모델을 사용할 수 있는지 확인합니다 (예: `gpt-oss:20b`, `ollama list`로 확인).
2. `cd backend`
3. `npm install`
4. `.env`에 다음이 포함되어 있는지 확인합니다:

```ini
PORT=3000
LOCAL_LLM_PROVIDER=ollama
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=gpt-oss:20b
```

5. `npm start`

### 프론트엔드

1. `cd frontend`
2. `npm install`
3. `npm run dev`

프론트엔드는 `VITE_API_URL`에 설정된 URL(기본값 `http://localhost:3000`)에서 백엔드를 예상합니다.

## 사용법

### 세션 생성하기

- 사이드바에서 **➕**를 클릭하여 새 대화 생성
- 세션은 첫 번째 메시지에서 자동으로 제목이 지정됩니다.
- 각 세션은 자체 대화 기록을 유지합니다.

### 세션 전환하기

- **☰** 메뉴 버튼을 클릭하여 사이드바를 토글합니다.
- 세션을 클릭하여 전환합니다.
- 활성 세션은 파란색으로 강조 표시됩니다.

### 세션 관리하기

- **세션 삭제**: 사이드바의 세션 옆에 있는 🗑️를 클릭합니다.
- **현재 채팅 삭제**: 헤더에서 🗑️를 클릭합니다.
- 모든 데이터는 브라우저 localStorage에 유지됩니다.

### 스트리밍

- 메시지는 실시간으로 스트리밍됩니다 (타자기 효과).
- `/chat` 요청에서 `stream: true`로 제어됩니다.

## 아키텍처

### 백엔드 (`backend/index.js`)

- **엔드포인트**:
  - `GET /health` — 공급자 상태를 반환합니다.
  - `POST /chat` — `{ messages, temperature, max_tokens, stream }`을 수락하고 Ollama로 전달합니다.
- **스트리밍**: `stream: true`일 때 백엔드는 Ollama의 스트리밍 응답을 SSE로 파이프합니다.
- **UTF-8 헤더**: 적절한 한국어/유니코드 렌더링을 보장합니다.

### 프론트엔드 (`frontend/src/`)

- **App.jsx**: 다중 세션 상태 관리를 포함한 기본 채팅 구성 요소.
- **styles.css**: 사이드바, 애니메이션 및 모바일 지원을 갖춘 반응형 UI.
- **저장소**: 세션은 `localStorage`의 `aidam_sessions` 아래에 JSON 배열로 저장됩니다.

## 구성

### 백엔드 환경 변수 (`.env`)

```ini
PORT=3000
LOCAL_LLM_PROVIDER=ollama
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=gpt-oss:20b
```

### 프론트엔드 환경 변수 (`.env`)

```ini
VITE_API_URL=http://localhost:3000
```

## 테스트

백엔드 테스트 스크립트 실행:

```powershell
cd backend
node test-chat.js
```

## 참고

- **한국어 텍스트 인코딩**: 백엔드는 `Content-Type: application/json; charset=utf-8`을 설정합니다. PowerShell에 깨진 텍스트가 표시되는 경우:

```powershell
chcp 65001
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
```

- **모델 선택**: `gpt-oss:20b`라는 정확한 모델 이름이 Ollama 설치에 있어야 합니다. `ollama list`로 확인하십시오.
- **세션 저장소**: 모든 세션은 클라이언트 측에 저장됩니다. 브라우저 데이터를 지우면 대화가 재설정됩니다.
- **스트리밍**: 프론트엔드 요청에서 `stream: false`로 설정하여 비활성화할 수 있습니다.

## 개발

### 백엔드

```powershell
cd backend
npm install
npm start
```

### 프론트엔드

```powershell
cd frontend
npm install
npm run dev
```

## 라이선스

MIT
