# News to Action

> AI 기반 뉴스 분석을 통한 맞춤 정책/투자 인사이트 서비스 PoC

## 프로젝트 개요

News to Action은 뉴스 데이터를 AI로 분석하여 사용자에게 맞춤형 정책 혜택과 투자 인사이트를 제공하는 서비스입니다.

### 주요 기능

- **AI 뉴스 분석**: 실시간 뉴스를 분석하여 트렌드와 인사이트 제공
- **맞춤 Action 추천**: 사용자 프로필 기반 정책/혜택 매칭
- **투자 시그널**: 산업별 뉴스 감성 분석 및 ETF 정보 제공
- **체크리스트 관리**: 정책 신청을 위한 단계별 가이드

## 기술 스택

### Frontend
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Framer Motion
- Lucide Icons

### Backend
- FastAPI
- Python 3.11
- Pydantic

### AI/ML
- Claude API (옵션)

## 빠른 시작

### 필수 요구사항

- Python 3.11+
- Node.js 18+
- npm 또는 yarn

### 설치 및 실행

#### Windows

```batch
# 저장소 클론 후
start.bat
```

#### macOS/Linux

```bash
# 저장소 클론 후
chmod +x start.sh
./start.sh
```

#### 수동 실행

```bash
# Backend
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# Frontend (새 터미널)
cd frontend
npm install
npm run dev
```

### 접속 URL

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API 문서**: http://localhost:8000/docs

## 프로젝트 구조

```
news_hackathon_final_poc/
├── backend/
│   ├── app/
│   │   ├── data/           # 샘플 데이터
│   │   ├── models/         # Pydantic 모델
│   │   ├── routers/        # API 라우터
│   │   ├── services/       # 비즈니스 로직
│   │   ├── config.py       # 설정
│   │   └── main.py         # FastAPI 앱
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/            # Next.js 페이지
│   │   ├── components/     # React 컴포넌트
│   │   ├── lib/            # 유틸리티
│   │   └── types/          # TypeScript 타입
│   └── package.json
├── docker-compose.yml
└── README.md
```

## API 엔드포인트

### 뉴스 API
- `GET /api/news/search` - 뉴스 검색
- `GET /api/news/cluster/{id}` - 클러스터 타임라인
- `GET /api/news/trending` - 트렌딩 토픽

### 아티클 API
- `POST /api/article/generate` - AI 아티클 생성
- `GET /api/article/{id}` - 아티클 조회

### Action API
- `GET /api/action/recommendations` - 맞춤 추천
- `GET /api/action/{id}` - 상세 조회
- `POST /api/action/{id}/start` - 트래킹 시작
- `PATCH /api/action/{id}/checklist/{item_id}` - 체크리스트 업데이트

### 투자 API
- `GET /api/investment/industries` - 산업 개요
- `GET /api/investment/industry/{id}` - 산업 상세

### 사용자 API
- `POST /api/user/onboarding` - 온보딩
- `GET /api/user/{id}/profile` - 프로필 조회
- `GET /api/user/{id}/feed` - 맞춤 피드

## 디자인 특징

- **매일경제 스타일**: 빨간색 포인트 컬러
- **AI 느낌**: 퍼플/블루 그라데이션
- **글래스모피즘**: 반투명 효과
- **애니메이션**: 부드러운 전환 효과

## 라이선스

MIT License

---

Powered by **Claude AI** & **매일경제**
