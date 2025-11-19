# AiDam Agent 빠른 시작 가이드

## 🎯 개요

채팅 GUI → **대화 분석 에이전트**로 전환 완료!

외부에서 채팅 데이터를 받아서:
1. AI가 자동 분석
2. 상세한 보고서 생성
3. 히스토리 관리

## 🚀 실행 방법

### 1. 백엔드 시작 (에이전트 모드)

```bash
cd backend
npm run agent
```

**출력:**
```
Agent backend listening on http://localhost:3000
Mode: Agent (Conversation Analysis & Report Generation)
Provider: ollama
Model: gpt-oss-uncensored:20b
Reports directory: D:\Github\AiDam_Proto_basic\backend\reports
```

### 2. 프론트엔드 시작

```bash
cd frontend
npm run dev
```

### 3. 브라우저 접속

**에이전트 대시보드:**
```
http://localhost:5173/agent.html
```

**기존 채팅 GUI (레거시):**
```
http://localhost:5173/
```

## 📝 사용 예시

### 예시 1: 텍스트로 입력

1. "Upload" 탭으로 이동
2. 다음과 같이 입력:

```
user: 안녕하세요!
assistant: 반갑습니다!
user: Python을 배우고 싶어요.
assistant: 좋은 선택입니다! 무엇부터 시작하고 싶으신가요?
```

3. "Analyze & Generate Report" 클릭
4. 자동으로 분석 및 보고서 생성

### 예시 2: 샘플 파일 사용

```bash
# 브라우저에서:
1. "Upload File" 버튼 클릭
2. sample-conversations/conversation1.txt 선택
3. "Analyze & Generate Report" 클릭
```

### 예시 3: API 직접 호출

```bash
# PowerShell에서:
$body = @{
    messages = @(
        @{ role = "user"; content = "Hello" }
        @{ role = "assistant"; content = "Hi there!" }
    )
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/process" `
    -Method Post `
    -ContentType "application/json" `
    -Body $body
```

## 📊 생성되는 보고서 내용

### 1. 분석 요약
- **Summary**: 대화 전체 요약 (2-3문장)
- **Main Topics**: 주요 주제 리스트
- **Sentiment**: 감정 분석 (positive/negative/neutral/mixed)
- **Statistics**: 메시지 수, 평균 길이 등

### 2. 상세 보고서 (Markdown)
- Executive Summary
- Conversation Overview
- Key Topics and Themes
- Detailed Analysis
- Participant Behavior
- Insights and Observations
- Statistics
- Recommendations

## 🗂️ 파일 구조

```
backend/
├── agent.js          # 에이전트 서버 (NEW)
├── reports/          # 생성된 보고서 저장
│   ├── report_1234567890.json
│   └── report_0987654321.json
└── package.json

frontend/
├── src/
│   ├── AgentDashboard.jsx    # 대시보드 UI (NEW)
│   ├── agent-styles.css      # 스타일
│   └── main-agent.jsx        # 엔트리 포인트
├── agent.html                # HTML (NEW)
└── package.json

sample-conversations/
├── conversation1.txt   # 한글 샘플
└── conversation2.txt   # 영어 샘플
```

## 🎨 UI 화면 구성

### Upload View (업로드 화면)
- 📤 텍스트 입력 영역
- 📁 파일 업로드 버튼
- 👀 파싱된 메시지 프리뷰
- 🚀 분석 시작 버튼

### Processing View (처리 중)
- ⏳ 애니메이션 스피너
- 📝 진행 상태 표시
- ✓ 단계별 체크마크

### Report View (보고서)
- 📊 분석 요약 카드
  - Summary
  - Sentiment 배지
  - Topic 태그
  - Statistics
- 📝 전체 보고서 (Markdown 렌더링)
- ← 새 분석 버튼

### Reports List (보고서 목록)
- 📊 생성된 보고서 카드 그리드
- 🗑️ 삭제 버튼
- 📅 생성 날짜
- 🏷️ 주제 태그

## 🔍 API 테스트

### 백엔드 테스트 스크립트 실행

```bash
cd backend
npm run test-agent
```

**테스트 내용:**
1. ✅ Health Check
2. ✅ Process Conversation
3. ✅ List Reports
4. ✅ Get Specific Report

## 💡 팁

### 1. 메시지 형식

**올바른 형식:**
```
user: 메시지 내용
assistant: 응답 내용
```

**JSON 형식도 지원:**
```json
[
  {"role": "user", "content": "메시지"},
  {"role": "assistant", "content": "응답"}
]
```

### 2. 파일 형식

**지원 파일:**
- `.txt` - 텍스트 파일
- `.json` - JSON 배열

**예시 TXT:**
```
user: 첫 메시지
assistant: 첫 응답
user: 두 번째 메시지
assistant: 두 번째 응답
```

**예시 JSON:**
```json
[
  {"role": "user", "content": "첫 메시지"},
  {"role": "assistant", "content": "첫 응답"}
]
```

### 3. 긴 대화 처리

- 제한 없음 (메모리가 허용하는 한)
- 권장: 50-100 메시지 이하
- 너무 긴 경우 분할 권장

### 4. 모델 선택

현재 모델: `gpt-oss-uncensored:20b`

**더 나은 분석을 원한다면:**
```bash
# 전문 무검열 모델 (추천)
ollama pull dolphin-mixtral:8x7b

# .env 수정
OLLAMA_MODEL=dolphin-mixtral:8x7b
```

## 🐛 문제 해결

### "Failed to fetch" 에러

**확인 사항:**
1. 백엔드 실행 중인지 확인
2. Ollama 실행 중인지 확인: `ollama list`
3. 포트 3000 사용 중인지 확인

**해결:**
```bash
# Ollama 시작
ollama serve

# 백엔드 재시작
cd backend
npm run agent
```

### 분석이 느린 경우

**원인:**
- 큰 모델 (20B)
- 긴 대화 (100+ 메시지)

**해결:**
```bash
# 더 작은 모델 사용
ollama pull llama3.1:8b

# .env 수정
OLLAMA_MODEL=llama3.1:8b
```

### 보고서가 저장되지 않음

**확인:**
```bash
# reports 디렉토리 존재 확인
ls backend/reports/

# 없으면 생성
mkdir backend/reports
```

## 📈 다음 단계

1. ✅ **완료**: 에이전트 시스템 구축
2. 🔄 **개선**: 
   - 웹훅으로 실시간 채팅 수신
   - 스케줄링 (자동 정기 분석)
   - 이메일 보고서 발송
   - 대시보드 차트/그래프
3. 🚀 **배포**:
   - Docker 컨테이너화
   - 클라우드 배포 (AWS/GCP)
   - API 키 인증 추가

## 📚 관련 문서

- [전체 README](./README-AGENT.md) - 상세 가이드
- [무검열 모델 가이드](./UNCENSORED_TROUBLESHOOTING.md)
- [API 문서](./README-AGENT.md#-api-엔드포인트)

## ✨ 완료!

에이전트 시스템이 성공적으로 전환되었습니다!

**접속 URL:**
- 🤖 Agent Dashboard: http://localhost:5173/agent.html
- 💬 Chat GUI (레거시): http://localhost:5173/

**백엔드:**
- 🔧 Agent API: http://localhost:3000

즐거운 분석 되세요! 🎉
