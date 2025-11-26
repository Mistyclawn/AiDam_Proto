# AiDam 에이담 - AI 고객 상담 분석 시스템

## 🎯 프로젝트 개요

**AiDam**은 고객 상담 대화를 분석하고 인사이트를 제공하는 AI 기반 에이전트 시스템입니다.

- **프론트엔드**: React 18.2.0 + Vite 5.4.21 (포트 5173)
- **백엔드**: Express 4.18.2 + LLM Agent (포트 3000)
- **AI 엔진**: Ollama (gpt-oss:20b) 또는 OpenAI (gpt-4)
- **분석 기능**: 감정 분석, 주제 추출, 개선점 제안, 상담 품질 평가
- **UI/UX**: 채팅 버블 UI, 2패널 레이아웃, 마크다운 리포트

## 🚀 실행 방법

### 필수 요구사항
- Node.js 16+ (프론트엔드)
- npm 또는 yarn 패키지 매니저

### 프론트엔드 실행 (React)

#### 1. Real 모드 (기본)
```bash
## 🚀 실행 방법

### 필수 요구사항
- Node.js 18+
- npm 또는 yarn
- Ollama (로컬 LLM 사용 시) 또는 OpenAI API Key

### 1. 환경 설정

```bash
# backend/.env 파일 생성
LLM_PROVIDER=ollama           # 'ollama' 또는 'openai'
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=gpt-oss:20b
OPENAI_API_KEY=your-api-key   # OpenAI 사용 시
OPENAI_MODEL=gpt-4
```

### 2. 백엔드 실행

```bash
cd backend
npm install
npm run agent    # 포트 3000에서 시작
```

### 3. 프론트엔드 실행

```bash
cd frontend
npm install
npm run dev      # 포트 5173에서 시작
```

### 4. 접속

## 🔧 프로젝트 구조

```
AiDam_Proto_basic/
├── backend/                       # Express 백엔드 서버
│   ├── agent.js                   # 메인 에이전트 서버 (포트 3000)
│   ├── .env                       # 환경 변수 (LLM 설정)
│   ├── package.json               # 백엔드 의존성
│   └── reports/                   # 생성된 보고서 저장 디렉토리
│       └── *.json                 # 분석 보고서 JSON 파일
│
├── frontend/                      # React 프론트엔드 (Vite)
│   ├── src/
│   │   ├── AgentDashboard.jsx     # 메인 대시보드 컴포넌트
│   │   ├── agent-styles.css       # 화이트-그레이 테마 스타일
│   │   ├── App.jsx                # 루트 컴포넌트
│   │   └── main.jsx               # Vite 진입점
│   ├── public/
│   │   └── sample-conversations/  # 샘플 대화 데이터
│   │       ├── conversation0.json # 인터넷 장애 문의
│   │       ├── conversation1.json # 통화품질 문의
│   │       └── ... (총 10개)      # 다양한 통신사 상담 시나리오
│   ├── package.json               # 프론트엔드 의존성
│   └── vite.config.js             # Vite 설정
│
├── sample-conversations/          # 원본 샘플 데이터 (백업)
└── README.md                      # 프로젝트 문서
```

- **[Menu2 API 명세서](./docs/Menu2API.md)**: 대시보드 및 통계 API 명세
- **[Menu3 API 명세서](./docs/Menu3API.md)**: 전환서비스추천 시스템 API 명세
- **[Menu4 API 명세서](./docs/Menu4API.md)**: 디지털 추모관 관련 API 명세
- **[사용자 관리 API 명세서](./docs/UserManagementAPI.md)**: 사용자 계정 관리 API 명세


## 🛠️ 기술 스택

**Frontend (React)**
- React 18.3.1 (UI 라이브러리)
- React Router DOM 6.28.0 (SPA 라우팅)
- React Bootstrap 2.10.10 (UI 컴포넌트)
- Bootstrap 5.3.7 (CSS 프레임워크)
- Chart.js 4.5.0 & react-chartjs-2 5.3.0 (데이터 시각화)
- Axios 1.11.0 (HTTP 클라이언트)
- Font Awesome 6.0.0 (아이콘 라이브러리)
- PapaParse 5.4.1 (CSV 파싱)

**Development Tools**
- Create React App 5.0.1 (개발 환경)
- React Scripts 5.0.1 (빌드 도구)
- React Testing Library (테스팅)
- Jest (단위 테스트)
- Web Vitals (성능 측정)

**CSS & Styling**
- CSS3 (커스텀 스타일)
- Bootstrap Icons
- 반응형 디자인 (모바일 퍼스트)
- CSS Grid & Flexbox

**State Management & Routing**
- React Context API (전역 상태 관리)
- React Hooks (useState, useEffect, useContext)
- Protected Routes (인증 기반 라우팅)
- Local Storage (토큰 저장)

## ✅ 개발 완료된 기능

### 1. 💬 대화 분석 시스템 (Core)
- ✅ **LLM 기반 분석**: Ollama/OpenAI 이중 프로바이더 지원
- ✅ **감정 분석**: 고객과 상담사의 감정 상태 파악
- ✅ **주요 토픽 추출**: 대화에서 핵심 주제 자동 추출 (배열 형태)
- ✅ **개선점 제안**: AI 기반 상담 품질 개선 제안
- ✅ **통계 정보**: 총 메시지 수, 역할별 메시지 수, 평균 길이
- ✅ **JSON 구조화**: 분석 결과를 구조화된 JSON으로 추출

### 2. 📊 리포트 생성 및 관리
- ✅ **한글 마크다운 보고서**: 요약, 감정, 주제, 인사이트, 개선점 포함
- ✅ **파일 기반 저장**: `backend/reports/` 디렉토리에 JSON 저장
- ✅ **히스토리 관리**: 생성된 보고서 목록 조회 및 재열람
- ✅ **보고서 삭제**: 개별 보고서 삭제 기능
- ✅ **타임스탬프**: 보고서 생성 시간 기록

### 3. 🎨 UI/UX (Frontend)
- ✅ **2패널 레이아웃**: 좌측 대화, 우측 분석 리포트
- ✅ **채팅 버블 UI**: 사용자(좌)/상담사(우) 구분 표시
- ✅ **화이트-그레이 테마**: 깔끔한 UI 디자인
- ✅ **마크다운 렌더링**: react-markdown으로 보고서 시각화
- ✅ **빈 상태 처리**: 대화 없을 때 안내 메시지
- ✅ **로딩 상태**: 분석 중 프로세스 표시

### 4. 📝 샘플 대화 시스템
- ✅ **10개 샘플 대화**: 통신사 고객 상담 시나리오
- ✅ **샘플 목록 UI**: 카드 형태로 샘플 선택 가능
- ✅ **원클릭 로드**: 샘플 클릭 시 자동 로드 및 분석
- ✅ **다양한 시나리오**: 긴급, 불만, 친절, 복잡한 상황 등

### 5. 📤 파일 업로드 및 파싱
- ✅ **JSON 형식 지원**: `[{"role": "user", "content": "..."}]`
- ✅ **텍스트 형식 지원**: `user: 메시지` 형태 파싱
- ✅ **일반 텍스트**: role 없는 텍스트도 자동 파싱
- ✅ **자동 분석**: 파일 로드 후 자동 분석 시작 (autoAnalyze)

### 6. 🔌 API 엔드포인트
- ✅ **POST /process**: 대화 분석 + 보고서 생성 (통합)
- ✅ **POST /analyze**: 대화 분석만 수행
- ✅ **POST /generate-report**: 보고서 생성
- ✅ **GET /reports**: 보고서 목록 조회
- ✅ **GET /reports/:id**: 특정 보고서 조회
- ✅ **DELETE /reports/:id**: 보고서 삭제
- ✅ **GET /health**: 서버 상태 확인

## 🚧 개발 중인 기능

### 1. 📞 통화 컨트롤 시스템 (Placeholder)
- 🔨 **통화 상태 표시**: UI만 구현 (실제 통화 연동 예정)
- 🔨 **통화 종료 버튼**: 비활성화 상태 (기능 미구현)
- 🔨 **녹음 중 표시등**: 애니메이션만 적용 (실제 녹음 기능 없음)
- 📋 **향후 계획**: 실시간 통화 시스템 연동

### 2. 🔐 인증 시스템 (예정)
- 📋 **로그인/회원가입**: 미구현
- 📋 **JWT 토큰**: 인증 시스템 없음
- 📋 **사용자 권한**: 미구현
- 📋 **세션 관리**: 미구현

### 3. 📈 대시보드 및 통계 (예정)
- 📋 **상담 통계**: 전체 상담 건수, 평균 시간 등
- 📋 **감정 추이 분석**: 시간별 감정 변화 그래프
- 📋 **주제 빈도 분석**: 가장 많은 문의 주제
- 📋 **상담사 성과**: 개별 상담사 분석

### 4. 🔄 실시간 분석 (예정)
- 📋 **WebSocket 연동**: 실시간 대화 스트리밍
- 📋 **라이브 분석**: 통화 중 실시간 감정/주제 분석
- 📋 **AI 어시스턴트**: 상담사에게 실시간 답변 제안
## 🛠️ 기술 스택

### Frontend
- **React 18.2.0**: UI 라이브러리
- **react-dom 18.2.0**: React DOM 렌더링
- **Vite 5.0.0**: 빌드 도구 (빠른 HMR, ESM 기반)
- **react-markdown 10.1.0**: 마크다운 렌더링
- **remark-gfm 4.0.1**: GitHub Flavored Markdown 지원
- **rehype-raw 7.0.0**: HTML in Markdown 지원
- **rehype-sanitize 6.0.0**: XSS 방지
- **@vitejs/plugin-react 4.0.0**: React Fast Refresh

### Backend
- **Express 4.18.2**: Node.js 웹 프레임워크
- **cors 2.8.5**: CORS 미들웨어
- **node-fetch 2.6.7**: HTTP 클라이언트 (Ollama/OpenAI API 호출)
- **dotenv 16.0.3**: 환경 변수 관리
- **File System (fs)**: 보고서 JSON 파일 저장/조회

### AI/LLM
- **이중 프로바이더 지원**:
  - **Ollama** (로컬): localhost:11434, gpt-oss:20b, 비용 절감, 데이터 프라이버시
  - **OpenAI** (클라우드): API 기반, gpt-4, 고성능, 안정성
- **한글 프롬프트 엔지니어링**: 모든 분석과 보고서를 한국어로 생성
- **JSON 추출**: 구조화된 분석 결과 파싱 (정규식 기반)
- **스트리밍 응답**: 실시간 LLM 출력

### 스타일링
- **CSS3**: 커스텀 스타일 (agent-styles.css)
- **화이트-그레이 테마**: 깔끔한 UI (#f5f5f5 배경)
- **채팅 버블 디자인**: 사용자/상담사 구분 (좌/우 정렬)
- **그라데이션 효과**: 보라색 계열 액센트 (#667eea, #764ba2)
- **애니메이션**: pulse, blink, hover 트랜지션

### 개발 도구
- **Git**: 버전 관리
- **npm**: 패키지 관리
- **PowerShell**: Windows 터미널
- **VS Code**: 개발 환경

## 개발중 기능

### AI/LLM
- **이중 프로바이더 지원**:
  - **Ollama** (로컬): localhost:11434, gpt-oss:20b, 비용 절감, 데이터 프라이버시
  - **OpenAI** (클라우드): API 기반, gpt-4, 고성능, 안정성
- **한글 프롬프트 엔지니어링**: 모든 분석과 보고서를 한국어로 생성
- **JSON 추출**: 구조화된 분석 결과 파싱 (정규식 기반)
- **스트리밍 응답**: 실시간 LLM 출력

### 스타일링
- **CSS3**: 커스텀 스타일 (agent-styles.css)
- **화이트-그레이 테마**: 깔끔한 UI (#f5f5f5 배경)
- **채팅 버블 디자인**: 사용자/상담사 구분 (좌/우 정렬)
- **그라데이션 효과**: 보라색 계열 액센트 (#667eea, #764ba2)
- **애니메이션**: pulse, blink, hover 트랜지션

### 개발 도구
- **Git**: 버전 관리
- **npm**: 패키지 관리
- **PowerShell**: Windows 터미널
- **VS Code**: 개발 환경

## 📋 API 엔드포인트

### Backend API (포트 3000)

| 메서드 | 엔드포인트 | 설명 |
|--------|------------|------|
| POST | `/process` | 대화 분석 + 보고서 생성 (통합) |
| POST | `/analyze` | 대화 분석만 수행 |
| POST | `/generate-report` | 분석 결과로부터 보고서 생성 |
| GET | `/reports` | 저장된 보고서 목록 조회 |
| GET | `/reports/:id` | 특정 보고서 조회 |
| DELETE | `/reports/:id` | 보고서 삭제 |
| GET | `/health` | 서버 상태 확인 |

### 요청 형식

```json
{
  "messages": [
    {"role": "user", "content": "안녕하세요"},
    {"role": "assistant", "content": "네 안녕하세요"}
  ]
}
```

### 응답 형식

```json
{
  "analysis": {
    "sentiment": "긍정적, 약간의 불만",
    "main_topics": ["인터넷 장애", "긴급 처리"],
    "key_insights": ["고객 불만 신속 처리", "..."],
    "improvement_suggestions": ["..."],
    "statistics": {
      "total_messages": 10,
      "user_messages": 5,
      "assistant_messages": 5,
      "average_message_length": 45
    }
  },
  "report": "# 상담 분석 보고서\n\n## 요약\n...",
  "timestamp": "2025-11-26T14:30:00.000Z",
  "id": "report_1732624200000"
}
```

## 🎯 사용 시나리오

### 시나리오 1: 샘플 대화 분석
1. "📝 샘플 대화" 버튼 클릭
2. 원하는 샘플 선택 (예: #3 청구서 이상)
3. 대화 내용 자동 로드
4. 자동 분석 시작 (autoAnalyze=true)
5. 리포트 확인

### 시나리오 2: 텍스트 파일 업로드
1. "📁 파일 업로드" 버튼 클릭
2. `.txt` 또는 `.json` 파일 선택
3. 자동 파싱 및 분석
4. 리포트 생성

### 시나리오 3: 히스토리 관리
1. "📚 히스토리" 버튼 클릭
2. 과거 보고서 목록 확인
3. 특정 보고서 클릭하여 재열람
4. 불필요한 보고서 삭제

## 🔧 환경 변수 설정

### backend/.env

```bash
# LLM 프로바이더 선택 ('ollama' 또는 'openai')
LLM_PROVIDER=ollama

# Ollama 설정 (로컬 LLM)
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=gpt-oss:20b

# OpenAI 설정 (클라우드 LLM)
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4
```

### 프로바이더 전환

**Ollama 사용 (비용 절감, 로컬 실행)**
```bash
LLM_PROVIDER=ollama
```

**OpenAI 사용 (고성능, 안정성)**
```bash
LLM_PROVIDER=openai
```

## 🚀 배포

### 프론트엔드 빌드

```bash
cd frontend
npm run build
# dist/ 폴더에 정적 파일 생성
```

### 백엔드 프로덕션 실행

```bash
cd backend
NODE_ENV=production node agent.js
```

## 📝 개발자 노트

- **한글 프롬프트**: 모든 LLM 프롬프트와 응답이 한국어로 작성됨
- **이중 프로바이더**: Ollama와 OpenAI 간 전환 가능
- **파일 기반 저장**: 보고서는 `backend/reports/`에 JSON 파일로 저장
- **자동 분석**: 대화 로드 시 자동으로 분석 시작
- **마크다운 렌더링**: react-markdown으로 보고서 시각화

---

**프로젝트**: AiDam (에이담)  
**버전**: v1.0.0  
**최종 업데이트**: 2025년 11월 26일