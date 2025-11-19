# AiDam Agent - 대화 분석 및 보고서 생성 시스템

외부 채팅 데이터를 받아 AI 기반으로 분석하고 상세한 보고서를 자동 생성하는 에이전트 시스템입니다.

## 🌟 주요 기능

### 🔍 대화 분석
- 자동 주제 추출
- 감정 분석 (긍정/부정/중립/혼합)
- 핵심 포인트 식별
- 참여자 행동 패턴 분석
- 대화 흐름 파악

### 📊 보고서 생성
- Markdown 형식의 전문적인 보고서
- Executive Summary 제공
- 통계 및 인사이트 포함
- 액션 가능한 추천사항

### 💾 데이터 관리
- 분석 결과 자동 저장
- 보고서 히스토리 관리
- 검색 및 필터링
- JSON 형식 내보내기/가져오기

## 🚀 빠른 시작

### 필수 요구사항

- Node.js 16+
- Ollama (로컬 LLM)
- 권장 모델: `gpt-oss-uncensored:20b` 또는 `dolphin-mixtral:8x7b`

### 설치 및 실행

1. **Ollama 모델 설치**
```bash
# 기본 모델
ollama pull gpt-oss:20b

# 무검열 모델 생성 (권장)
ollama create gpt-oss-uncensored:20b -f Modelfile.uncensored

# 또는 전문 무검열 모델
ollama pull dolphin-mixtral:8x7b
```

2. **백엔드 설정**
```bash
cd backend
npm install

# .env 파일 생성
cat > .env << EOL
LOCAL_LLM_PROVIDER=ollama
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=gpt-oss-uncensored:20b
PORT=3000
EOL

# 에이전트 모드로 실행
npm run agent
```

3. **프론트엔드 실행**
```bash
cd frontend
npm install
npm run dev
```

4. **브라우저 접속**
- Agent Dashboard: `http://localhost:5173/agent.html`
- Chat GUI (레거시): `http://localhost:5173/`

## 📖 사용 방법

### 방법 1: 텍스트 직접 입력

1. "Upload" 탭으로 이동
2. 대화 내용을 다음 형식으로 입력:
```
user: 첫 번째 사용자 메시지
assistant: AI의 응답
user: 두 번째 사용자 메시지
assistant: AI의 두 번째 응답
```

3. "Analyze & Generate Report" 버튼 클릭
4. 분석 완료 후 자동으로 보고서 표시

### 방법 2: 파일 업로드

1. TXT 또는 JSON 파일 준비
2. "Upload File" 버튼 클릭
3. 파일 선택 후 자동 파싱
4. "Analyze & Generate Report" 실행

### 방법 3: API 직접 호출

```bash
# 샘플 대화 분석
curl -X POST http://localhost:3000/process \
  -H "Content-Type: application/json" \
  -d @sample-conversations/conversation1.json
```

## 🔌 API 엔드포인트

### `POST /process`
대화를 분석하고 보고서를 생성 (통합 API)

**요청:**
```json
{
  "messages": [
    {"role": "user", "content": "Hello"},
    {"role": "assistant", "content": "Hi there!"}
  ],
  "metadata": {
    "source": "manual_upload"
  }
}
```

**응답:**
```json
{
  "success": true,
  "reportId": "report_1234567890",
  "analysis": {
    "summary": "Brief conversation summary",
    "main_topics": ["greeting", "introduction"],
    "sentiment": "positive",
    ...
  },
  "report": "# Analysis Report\n\n...",
  "created_at": "2025-11-19T..."
}
```

### `POST /analyze`
대화 분석만 수행

### `POST /generate-report`
분석 결과로부터 보고서 생성

### `GET /reports`
저장된 보고서 목록 조회

### `GET /reports/:id`
특정 보고서 조회

### `DELETE /reports/:id`
보고서 삭제

### `GET /health`
서버 상태 확인

### `GET /models`
사용 가능한 Ollama 모델 목록

## 📁 프로젝트 구조

```
AiDam_Proto_basic/
├── backend/
│   ├── agent.js              # 에이전트 백엔드 (새로운)
│   ├── index.js              # 채팅 백엔드 (레거시)
│   ├── reports/              # 생성된 보고서 저장
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── AgentDashboard.jsx   # 에이전트 UI (새로운)
│   │   ├── agent-styles.css     # 에이전트 스타일
│   │   ├── main-agent.jsx       # 에이전트 엔트리
│   │   ├── App.jsx              # 채팅 UI (레거시)
│   │   └── main.jsx             # 채팅 엔트리
│   ├── agent.html               # 에이전트 HTML
│   └── index.html               # 채팅 HTML
├── sample-conversations/         # 샘플 데이터
├── Modelfile.uncensored         # 무검열 모델 정의
└── README.md
```

## 🎨 UI 스크린샷

### Upload View
- 채팅 데이터 입력/업로드
- 실시간 메시지 파싱 프리뷰
- 파일 드래그 앤 드롭

### Processing View
- 진행 상황 표시
- 단계별 진행률
- 애니메이션 로딩

### Report View
- Executive Summary
- 주제 및 감정 분석
- 상세 보고서 (Markdown)
- 통계 대시보드

### Reports List
- 생성된 보고서 히스토리
- 카드 형식 레이아웃
- 검색 및 필터링
- 빠른 프리뷰

## ⚙️ 설정

### 환경 변수 (backend/.env)

```env
# LLM Provider
LOCAL_LLM_PROVIDER=ollama

# Ollama Configuration
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=gpt-oss-uncensored:20b

# Server Port
PORT=3000
```

### 프론트엔드 설정 (frontend/.env)

```env
VITE_API_URL=http://localhost:3000
```

## 🔧 고급 사용법

### 분석 품질 개선

1. **더 나은 모델 사용**
```bash
ollama pull dolphin-mixtral:8x7b
# .env에서 OLLAMA_MODEL 변경
```

2. **프롬프트 커스터마이징**
`backend/agent.js`의 `analysisPrompt`와 `reportPrompt` 수정

3. **온도 조정**
`callLLM` 함수에서 `temperature` 값 조정 (0.1-1.0)

### 배치 처리

여러 대화를 한번에 처리:
```bash
for file in sample-conversations/*.txt; do
  curl -X POST http://localhost:3000/process \
    -H "Content-Type: application/json" \
    -d @"$file"
done
```

### 데이터 백업

```bash
# 보고서 백업
cp -r backend/reports backend/reports_backup_$(date +%Y%m%d)

# JSON으로 내보내기
curl http://localhost:3000/reports > reports_backup.json
```

## 🐛 문제 해결

### 분석이 실패하는 경우

1. Ollama 실행 확인: `ollama list`
2. 모델 로드 확인: `ollama run gpt-oss-uncensored:20b "test"`
3. 백엔드 로그 확인
4. 메시지 형식 검증 (role: user/assistant/system)

### 보고서가 생성되지 않는 경우

1. `backend/reports/` 디렉토리 권한 확인
2. 디스크 공간 확인
3. LLM 응답 시간 (큰 모델은 느릴 수 있음)
4. 타임아웃 설정 확인

### 성능 최적화

1. **더 작은 모델 사용**: `llama3.1:8b`
2. **num_predict 조정**: 보고서 길이 제한
3. **배치 크기 조정**: 한번에 처리할 메시지 수
4. **캐싱 구현**: 동일한 대화 재분석 방지

## 📚 참고 문서

- [Ollama 문서](https://ollama.ai/docs)
- [무검열 모델 가이드](./UNCENSORED_TROUBLESHOOTING.md)
- [모델 커스터마이징](./CUSTOMIZATION.md)

## 🤝 기여

이슈나 개선 사항이 있으면 GitHub Issues에 등록해주세요.

## 📄 라이선스

MIT License

## 🔄 버전 이력

### v2.0.0 (2025-11-19) - Agent Mode
- ✨ 에이전트 시스템으로 전환
- 📊 대화 분석 기능 추가
- 📝 자동 보고서 생성
- 💾 보고서 히스토리 관리
- 🎨 새로운 대시보드 UI

### v1.0.0 - Chat Mode (Legacy)
- 💬 실시간 채팅 인터페이스
- 🔄 스트리밍 응답
- 📁 세션 관리
- 🎨 마크다운 렌더링

## 📞 문의

프로젝트 관련 문의: GitHub Issues
