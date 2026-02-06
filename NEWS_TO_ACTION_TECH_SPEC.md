# News to Action - 기술 구현 스펙

> Claude Code One-Shot PoC 생성용 상세 스펙

---

## 0. 프로젝트 메타 정보

```yaml
project_name: news-to-action
description: 뉴스 기반 맞춤 정책/투자 인사이트 서비스
version: 0.1.0 (PoC)

tech_stack:
  frontend:
    framework: Next.js 14 (App Router)
    language: TypeScript 5.x
    styling: Tailwind CSS 3.x
    ui_library: shadcn/ui
    state: React hooks + Context
    
  backend:
    framework: FastAPI 0.109+
    language: Python 3.11
    async: asyncio
    
  ai:
    llm: Claude API (claude-sonnet-4-5-20250514)
    embedding: Voyage AI (voyage-3)
    
  database:
    vector_db: Qdrant (로컬 또는 Cloud)
    relational: Supabase (PostgreSQL)
    cache: Redis (선택)
    
  deployment:
    frontend: Vercel
    backend: Railway
    container: Docker
```

---

## 1. 환경 설정

### 1.1 환경 변수 (.env)

```bash
# ===================
# Backend (.env)
# ===================

# Claude API
ANTHROPIC_API_KEY=sk-ant-api03-xxxxx

# Voyage AI (임베딩)
VOYAGE_API_KEY=pa-xxxxx

# Qdrant Vector DB
QDRANT_URL=http://localhost:6333
# Cloud 사용 시: QDRANT_URL=https://xxxxx.qdrant.io
QDRANT_API_KEY=xxxxx

# Supabase
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJxxxxx
SUPABASE_SERVICE_KEY=eyJxxxxx

# Redis (선택)
REDIS_URL=redis://localhost:6379

# Server
HOST=0.0.0.0
PORT=8000
DEBUG=true

# ===================
# Frontend (.env.local)
# ===================

NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxx
```

### 1.2 의존성

**Backend (requirements.txt)**
```
fastapi==0.109.0
uvicorn[standard]==0.27.0
anthropic==0.18.0
voyageai==0.2.0
qdrant-client==1.7.0
supabase==2.3.0
pydantic==2.6.0
pydantic-settings==2.1.0
python-dotenv==1.0.0
httpx==0.26.0
numpy==1.26.0
scikit-learn==1.4.0
hdbscan==0.8.33
python-multipart==0.0.6
```

**Frontend (package.json 핵심)**
```json
{
  "dependencies": {
    "next": "14.1.0",
    "react": "18.2.0",
    "react-dom": "18.2.0",
    "typescript": "5.3.0",
    "@supabase/supabase-js": "2.39.0",
    "tailwindcss": "3.4.0",
    "framer-motion": "10.18.0",
    "lucide-react": "0.312.0",
    "class-variance-authority": "0.7.0",
    "clsx": "2.1.0",
    "tailwind-merge": "2.2.0"
  }
}
```

---

## 2. 데이터 모델 상세

### 2.1 Supabase 스키마 (PostgreSQL)

```sql
-- 사용자 프로필
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- 기본 정보
  age_group VARCHAR(20), -- '10대', '20대', '30대', '40대', '50대', '60대 이상'
  region VARCHAR(20),    -- '서울', '경기', '인천', ...
  
  -- 주거/경제 정보
  housing_type VARCHAR(20),  -- '자가', '전세', '월세', '가족 소유', '기타'
  income_level VARCHAR(30),  -- '3천만원 미만', '3천-5천만원', ...
  employment_status VARCHAR(20), -- '직장인', '자영업', '학생', '구직중', '은퇴'
  company_size VARCHAR(20),  -- '대기업', '중소기업', '스타트업', '공공기관'
  
  -- 관심사
  interests TEXT[],      -- ['청년정책', '부동산', '투자', ...]
  investment_interests TEXT[], -- ['반도체', '이차전지', '건설', ...]
  
  -- 뉴스 소비 패턴
  news_frequency VARCHAR(20), -- '매일', '주 3-4회', '가끔'
  preferred_difficulty VARCHAR(20), -- 'easy', 'standard', 'detailed'
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 사용자 활동 로그
CREATE TABLE user_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  
  activity_type VARCHAR(30), -- 'view', 'click', 'search', 'action_start', 'action_complete'
  target_type VARCHAR(20),   -- 'news', 'article', 'action', 'etf'
  target_id VARCHAR(100),
  
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 생성된 아티클 캐시
CREATE TABLE generated_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cluster_id VARCHAR(100),
  user_id UUID REFERENCES auth.users(id),
  
  title TEXT,
  summary TEXT,
  content JSONB,  -- sections array
  difficulty VARCHAR(20),
  
  source_news_ids TEXT[],
  news_date_range VARCHAR(50),
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Action 진행 상태
CREATE TABLE user_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  action_id VARCHAR(100),
  
  status VARCHAR(20), -- 'started', 'in_progress', 'completed', 'abandoned'
  checklist_progress JSONB DEFAULT '[]',
  
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- RLS 정책
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE generated_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_actions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile" ON user_profiles
  FOR SELECT USING (auth.uid() = user_id);
  
CREATE POLICY "Users can update own profile" ON user_profiles
  FOR UPDATE USING (auth.uid() = user_id);
```

### 2.2 Qdrant 컬렉션 스키마

```python
# 뉴스 컬렉션
news_collection_config = {
    "collection_name": "news",
    "vectors_config": {
        "size": 1024,  # voyage-3 차원
        "distance": "Cosine"
    },
    "payload_schema": {
        "id": "keyword",
        "title": "text",
        "content": "text",
        "summary": "text",
        "published_at": "datetime",
        "source": "keyword",
        "category": "keyword",        # 경제, 정책, 부동산, 산업
        "sub_category": "keyword",    # 매경 소분류
        "keywords": "keyword[]",
        "url": "keyword",
        "industry": "keyword",        # 반도체, 이차전지, 건설 등
        "entities": "keyword[]",      # 언급된 기업/인물
        "topic_chain_id": "keyword",  # 같은 주제 체인
        "is_latest_in_chain": "bool",
        "sentiment": "keyword",       # positive, negative, neutral
    }
}
```

### 2.3 Pydantic 모델

```python
# backend/app/models/news.py
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum

class NewsCategory(str, Enum):
    ECONOMY = "경제"
    POLICY = "정책"
    REAL_ESTATE = "부동산"
    INDUSTRY = "산업"
    MARKET = "마켓"

class Industry(str, Enum):
    SEMICONDUCTOR = "반도체"
    BATTERY = "이차전지"
    CONSTRUCTION = "건설"
    BIO = "바이오"
    IT = "IT/통신"
    AUTO = "자동차"
    FINANCE = "금융"
    ENERGY = "에너지"

class Sentiment(str, Enum):
    POSITIVE = "positive"
    NEGATIVE = "negative"
    NEUTRAL = "neutral"

class News(BaseModel):
    id: str
    title: str
    content: str
    summary: Optional[str] = None
    published_at: datetime
    source: str = "매일경제"
    category: NewsCategory
    sub_category: Optional[str] = None
    keywords: List[str] = []
    url: str
    industry: Optional[Industry] = None
    entities: List[str] = []  # 기업명, 인물명
    topic_chain_id: Optional[str] = None
    is_latest_in_chain: bool = False
    sentiment: Optional[Sentiment] = None

class NewsCluster(BaseModel):
    cluster_id: str
    topic: str
    news_ids: List[str]
    news_count: int
    date_range: str
    latest_news: News
    sentiment_summary: Optional[dict] = None  # {positive: 5, negative: 2, neutral: 3}

class NewsSearchResult(BaseModel):
    news: List[News]
    clusters: List[NewsCluster]
    total: int
```

```python
# backend/app/models/article.py
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class ArticleSection(BaseModel):
    title: str
    content: str
    source_news_ids: List[str]
    timestamp_range: Optional[str] = None

class GeneratedArticle(BaseModel):
    id: str
    title: str
    summary: str
    sections: List[ArticleSection]
    
    # AI 판단 과정 (Anthropic 투명성)
    ai_process: Optional[dict] = None  # {searched: 47, clustered: 12, used: 5}
    
    # 맞춤 정보
    personalized_insights: Optional[str] = None
    difficulty: str = "standard"  # easy, standard, detailed
    
    # 메타데이터
    topic: str
    cluster_id: str
    source_news_ids: List[str]
    news_date_range: str
    generated_at: datetime

class ArticleGenerateRequest(BaseModel):
    cluster_id: Optional[str] = None
    query: Optional[str] = None
    user_id: Optional[str] = None
    difficulty: str = "standard"
```

```python
# backend/app/models/action.py
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime, date
from enum import Enum

class ActionType(str, Enum):
    POLICY_APPLICATION = "정책 신청"
    INVESTMENT_INFO = "투자 정보"
    DOCUMENT_PREP = "서류 준비"
    SITE_REDIRECT = "사이트 이동"

class ActionStatus(str, Enum):
    AVAILABLE = "available"
    DEADLINE_SOON = "deadline_soon"
    EXPIRED = "expired"
    NOT_ELIGIBLE = "not_eligible"

class ChecklistItem(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    how_to_get: Optional[str] = None
    required: bool = True
    is_completed: bool = False

class Action(BaseModel):
    id: str
    title: str
    description: str
    action_type: ActionType
    
    # 자격 조건
    eligibility_criteria: Dict[str, Any]
    
    # 혜택 정보
    benefit_amount: Optional[str] = None
    benefit_description: Optional[str] = None
    
    # 신청 정보
    deadline: Optional[date] = None
    deadline_d_day: Optional[int] = None
    application_url: Optional[str] = None
    checklist: List[ChecklistItem] = []
    required_documents: List[str] = []
    
    # 매칭 정보
    match_score: Optional[float] = None
    match_reasons: List[str] = []
    
    # 관련 뉴스
    related_news_ids: List[str] = []
    
    status: ActionStatus = ActionStatus.AVAILABLE

class ActionRecommendationResponse(BaseModel):
    recommendations: List[Action]
    total_potential_benefit: str
```

```python
# backend/app/models/investment.py
from pydantic import BaseModel
from typing import List, Optional
from enum import Enum

class SignalType(str, Enum):
    POSITIVE = "positive"
    NEGATIVE = "negative"
    NEUTRAL = "neutral"

class IndustrySummary(BaseModel):
    industry: str
    industry_kr: str  # 한글명
    signal: SignalType
    signal_reason: str  # "호재 뉴스 85%"
    news_count: int
    trend: str  # "up", "down", "stable"
    headline: str  # 대표 헤드라인
    
class IndustryDetail(BaseModel):
    industry: str
    industry_kr: str
    signal: SignalType
    
    # AI 분석 요약
    ai_summary: str
    key_points: List[str]
    
    # 뉴스 타임라인
    news_timeline: List[dict]  # [{date, news: []}]
    
    # 관련 ETF
    related_etfs: List['ETFInfo']
    
    # 뉴스 통계
    sentiment_stats: dict  # {positive: 10, negative: 2, neutral: 5}

class ETFInfo(BaseModel):
    name: str
    ticker: str
    signal: SignalType
    return_1m: Optional[str] = None  # "+12.5%"
    return_3m: Optional[str] = None
    description: Optional[str] = None
    top_holdings: List[str] = []  # ["삼성전자", "SK하이닉스"]
    info_url: Optional[str] = None
```

```python
# backend/app/models/user.py
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from enum import Enum

class AgeGroup(str, Enum):
    TEEN = "10대"
    TWENTIES = "20대"
    THIRTIES = "30대"
    FORTIES = "40대"
    FIFTIES = "50대"
    SIXTIES_PLUS = "60대 이상"

class DifficultyLevel(str, Enum):
    EASY = "easy"        # 노년/청소년용
    STANDARD = "standard"  # 일반
    DETAILED = "detailed"  # 전문가용

class UserProfile(BaseModel):
    id: str
    user_id: Optional[str] = None
    
    # 기본 정보
    age_group: Optional[AgeGroup] = None
    region: Optional[str] = None
    
    # 경제 정보
    housing_type: Optional[str] = None
    income_level: Optional[str] = None
    employment_status: Optional[str] = None
    
    # 관심사
    interests: List[str] = []
    investment_interests: List[str] = []
    
    # 설정
    preferred_difficulty: DifficultyLevel = DifficultyLevel.STANDARD
    
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

class OnboardingRequest(BaseModel):
    age_group: AgeGroup
    region: str
    interests: List[str]
    housing_type: Optional[str] = None
    employment_status: Optional[str] = None
    investment_interests: Optional[List[str]] = []
```

---

## 3. API 상세 스펙

### 3.1 뉴스 API

```python
# backend/app/routers/news.py
from fastapi import APIRouter, Query, HTTPException
from typing import Optional, List

router = APIRouter(prefix="/api/news", tags=["news"])

@router.get("/search")
async def search_news(
    q: str = Query(..., description="검색 쿼리"),
    days_back: int = Query(default=30, le=365),
    category: Optional[str] = Query(default=None),
    industry: Optional[str] = Query(default=None),
    limit: int = Query(default=20, le=100)
) -> dict:
    """
    시계열 RAG 기반 뉴스 검색
    
    Returns:
        {
            "success": true,
            "data": {
                "news": [...],
                "clusters": [...],
                "total": 47
            }
        }
    """
    pass

@router.get("/cluster/{cluster_id}")
async def get_cluster_timeline(cluster_id: str) -> dict:
    """
    클러스터의 뉴스 타임라인 조회
    
    Returns:
        {
            "success": true,
            "data": {
                "cluster_id": "...",
                "topic": "청년 주거 정책",
                "timeline": [
                    {"date": "2024-01-15", "news": [...]},
                    {"date": "2024-03-01", "news": [...]}
                ],
                "summary": "..."
            }
        }
    """
    pass

@router.get("/trending")
async def get_trending_topics(
    limit: int = Query(default=10, le=20)
) -> dict:
    """
    실시간 트렌딩 토픽
    
    Returns:
        {
            "success": true,
            "data": {
                "trending": [
                    {"topic": "윤석열 탄핵", "news_count": 150, "trend": "up"},
                    {"topic": "반도체 호황", "news_count": 80, "trend": "stable"}
                ]
            }
        }
    """
    pass
```

### 3.2 아티클 API

```python
# backend/app/routers/article.py
from fastapi import APIRouter, HTTPException
from app.models.article import ArticleGenerateRequest, GeneratedArticle

router = APIRouter(prefix="/api/article", tags=["article"])

@router.post("/generate")
async def generate_article(request: ArticleGenerateRequest) -> dict:
    """
    AI 기획 아티클 생성
    
    Request Body:
        {
            "cluster_id": "cluster_001",  // 또는
            "query": "청년 주거 정책",
            "user_id": "user_001",        // optional, 맞춤화용
            "difficulty": "standard"       // easy, standard, detailed
        }
    
    Returns:
        {
            "success": true,
            "data": {
                "article": {
                    "id": "article_001",
                    "title": "청년 주거 정책, 6개월간의 변화",
                    "summary": "...",
                    "sections": [...],
                    "ai_process": {
                        "searched_news": 47,
                        "clustered_news": 12,
                        "used_news": 5,
                        "model": "claude-sonnet-4-5-20250514"
                    },
                    "personalized_insights": "회원님은 20대 서울 거주자로...",
                    "difficulty": "standard"
                },
                "sources": [...]
            }
        }
    """
    pass

@router.get("/{article_id}")
async def get_article(article_id: str) -> dict:
    """
    생성된 아티클 조회 (캐시)
    """
    pass
```

### 3.3 Action API

```python
# backend/app/routers/action.py
from fastapi import APIRouter, Query
from typing import Optional

router = APIRouter(prefix="/api/action", tags=["action"])

@router.get("/recommendations")
async def get_recommendations(
    user_id: str = Query(...)
) -> dict:
    """
    사용자 맞춤 Action 추천
    
    Returns:
        {
            "success": true,
            "data": {
                "recommendations": [
                    {
                        "id": "action_001",
                        "title": "청년월세 한시 특별지원",
                        "description": "...",
                        "benefit_amount": "최대 240만원",
                        "deadline": "2025-02-28",
                        "deadline_d_day": 45,
                        "status": "deadline_soon",
                        "match_score": 0.95,
                        "match_reasons": ["20대", "서울 거주", "월세 거주"]
                    }
                ],
                "total_potential_benefit": "약 500만원"
            }
        }
    """
    pass

@router.get("/{action_id}")
async def get_action_detail(
    action_id: str,
    user_id: Optional[str] = Query(default=None)
) -> dict:
    """
    Action 상세 + 체크리스트
    
    Returns:
        {
            "success": true,
            "data": {
                "action": {
                    "id": "action_001",
                    "title": "청년월세 한시 특별지원",
                    "eligibility": {
                        "is_eligible": true,
                        "criteria_met": ["나이: 20대 ✓", "지역: 서울 ✓"],
                        "criteria_not_met": []
                    },
                    "checklist": [
                        {
                            "id": "check_001",
                            "title": "주민등록등본 준비",
                            "how_to_get": "정부24에서 무료 발급",
                            "required": true,
                            "is_completed": false
                        }
                    ],
                    "application_url": "https://www.bokjiro.go.kr/..."
                },
                "related_articles": [...]
            }
        }
    """
    pass

@router.post("/{action_id}/start")
async def start_action(action_id: str, user_id: str) -> dict:
    """
    Action 시작 (체크리스트 트래킹 시작)
    """
    pass

@router.patch("/{action_id}/checklist/{item_id}")
async def update_checklist(
    action_id: str,
    item_id: str,
    user_id: str,
    is_completed: bool
) -> dict:
    """
    체크리스트 항목 완료 상태 업데이트
    """
    pass
```

### 3.4 투자 인사이트 API

```python
# backend/app/routers/investment.py
from fastapi import APIRouter, Query

router = APIRouter(prefix="/api/investment", tags=["investment"])

@router.get("/industries")
async def get_industry_overview() -> dict:
    """
    산업별 뉴스 시그널 개요
    
    Returns:
        {
            "success": true,
            "data": {
                "industries": [
                    {
                        "industry": "semiconductor",
                        "industry_kr": "반도체",
                        "signal": "positive",
                        "signal_reason": "호재 뉴스 85%",
                        "news_count": 12,
                        "trend": "up",
                        "headline": "반도체 최호황기 … D램 값 폭등"
                    },
                    {
                        "industry": "battery",
                        "industry_kr": "이차전지",
                        "signal": "negative",
                        "signal_reason": "악재 뉴스 72%",
                        "news_count": 15,
                        "trend": "down",
                        "headline": "이차전지 악재… 연이은 공급 계약 해지"
                    }
                ],
                "updated_at": "2025-01-18T12:00:00Z"
            }
        }
    """
    pass

@router.get("/industry/{industry}")
async def get_industry_detail(industry: str) -> dict:
    """
    산업별 상세 분석
    
    Returns:
        {
            "success": true,
            "data": {
                "industry": "semiconductor",
                "industry_kr": "반도체",
                "signal": "positive",
                
                "ai_summary": "2024년 4분기부터 반도체 업황이 급격히 개선...",
                "key_points": [
                    "AI 서버용 HBM 수요 급증",
                    "D램/낸드 가격 3개월 연속 상승",
                    "엔비디아 HBM4 수요 전망"
                ],
                
                "news_timeline": [
                    {
                        "date": "2024-11-20",
                        "news": [{...}]
                    }
                ],
                
                "sentiment_stats": {
                    "positive": 10,
                    "negative": 2,
                    "neutral": 5
                },
                
                "related_etfs": [
                    {
                        "name": "KODEX AI반도체핵심장비",
                        "ticker": "471290",
                        "signal": "positive",
                        "return_1m": "+12.5%",
                        "top_holdings": ["SK하이닉스", "삼성전자"]
                    }
                ]
            }
        }
    """
    pass

@router.get("/etf/{industry}")
async def get_industry_etfs(industry: str) -> dict:
    """
    산업별 관련 ETF 목록
    """
    pass
```

### 3.5 사용자 API

```python
# backend/app/routers/user.py
from fastapi import APIRouter
from app.models.user import UserProfile, OnboardingRequest

router = APIRouter(prefix="/api/user", tags=["user"])

@router.post("/onboarding")
async def complete_onboarding(request: OnboardingRequest) -> dict:
    """
    온보딩 완료 - 프로필 생성
    """
    pass

@router.get("/{user_id}/profile")
async def get_profile(user_id: str) -> dict:
    """
    사용자 프로필 조회
    """
    pass

@router.patch("/{user_id}/profile")
async def update_profile(user_id: str, updates: dict) -> dict:
    """
    프로필 업데이트
    """
    pass

@router.get("/{user_id}/feed")
async def get_personalized_feed(
    user_id: str,
    limit: int = 20
) -> dict:
    """
    맞춤 피드 - 관심사 기반 뉴스 + Action + 투자 인사이트
    """
    pass

@router.post("/activity")
async def log_activity(
    user_id: str,
    activity_type: str,
    target_type: str,
    target_id: str
) -> dict:
    """
    사용자 활동 로깅
    """
    pass
```

---

## 4. 핵심 서비스 구현

### 4.1 시계열 RAG 서비스

```python
# backend/app/services/temporal_rag.py
from qdrant_client import QdrantClient
from qdrant_client.models import Filter, FieldCondition, Range, MatchValue
import voyageai
from datetime import datetime, timedelta
from typing import List, Dict, Optional
import numpy as np
from app.config import settings

class TemporalRAG:
    def __init__(self):
        self.qdrant = QdrantClient(
            url=settings.QDRANT_URL,
            api_key=settings.QDRANT_API_KEY if settings.QDRANT_API_KEY else None
        )
        self.voyage = voyageai.Client(api_key=settings.VOYAGE_API_KEY)
        self.collection_name = "news"
    
    async def embed_text(self, text: str) -> List[float]:
        """텍스트 임베딩 생성"""
        result = self.voyage.embed(
            texts=[text],
            model="voyage-3"
        )
        return result.embeddings[0]
    
    def calculate_time_decay(self, published_at: datetime, half_life_days: int = 7) -> float:
        """
        시간 감쇠 점수 계산
        - 최신 뉴스일수록 높은 점수
        - half_life_days: 점수가 절반이 되는 기간
        """
        days_old = (datetime.now() - published_at).days
        decay = 0.5 ** (days_old / half_life_days)
        return decay
    
    async def search_with_time_decay(
        self,
        query: str,
        days_back: int = 30,
        limit: int = 20,
        category: Optional[str] = None,
        industry: Optional[str] = None,
        time_weight: float = 0.3  # 시간 가중치 비율
    ) -> List[Dict]:
        """
        시간 가중치가 적용된 뉴스 검색
        
        Final Score = similarity * (1 - time_weight) + time_decay * time_weight
        """
        query_embedding = await self.embed_text(query)
        
        # 필터 조건 구성
        must_conditions = [
            FieldCondition(
                key="published_at",
                range=Range(
                    gte=(datetime.now() - timedelta(days=days_back)).isoformat()
                )
            )
        ]
        
        if category:
            must_conditions.append(
                FieldCondition(key="category", match=MatchValue(value=category))
            )
        
        if industry:
            must_conditions.append(
                FieldCondition(key="industry", match=MatchValue(value=industry))
            )
        
        # 벡터 검색 (더 많이 가져와서 재정렬)
        results = self.qdrant.search(
            collection_name=self.collection_name,
            query_vector=query_embedding,
            query_filter=Filter(must=must_conditions) if must_conditions else None,
            limit=limit * 3,
            with_payload=True
        )
        
        # 시간 가중치 적용하여 재정렬
        scored_results = []
        for r in results:
            published_at = datetime.fromisoformat(r.payload["published_at"].replace("Z", "+00:00"))
            time_decay = self.calculate_time_decay(published_at)
            
            final_score = (r.score * (1 - time_weight)) + (time_decay * time_weight)
            
            scored_results.append({
                **r.payload,
                "id": r.id if isinstance(r.id, str) else str(r.id),
                "similarity_score": r.score,
                "time_decay_score": time_decay,
                "final_score": final_score
            })
        
        # 최종 점수로 정렬
        scored_results.sort(key=lambda x: x["final_score"], reverse=True)
        
        return scored_results[:limit]
    
    async def get_topic_chain(self, anchor_news_id: str) -> List[Dict]:
        """
        앵커 뉴스와 같은 주제 체인의 모든 뉴스 조회 (시간순)
        """
        # 앵커 뉴스 조회
        anchor_results = self.qdrant.retrieve(
            collection_name=self.collection_name,
            ids=[anchor_news_id],
            with_payload=True
        )
        
        if not anchor_results:
            return []
        
        anchor = anchor_results[0]
        topic_chain_id = anchor.payload.get("topic_chain_id")
        
        if not topic_chain_id:
            return [anchor.payload]
        
        # 같은 체인의 모든 뉴스 조회
        chain_results, _ = self.qdrant.scroll(
            collection_name=self.collection_name,
            scroll_filter=Filter(
                must=[
                    FieldCondition(
                        key="topic_chain_id",
                        match=MatchValue(value=topic_chain_id)
                    )
                ]
            ),
            limit=100,
            with_payload=True
        )
        
        # 시간순 정렬
        chain_news = sorted(
            [r.payload for r in chain_results],
            key=lambda x: x["published_at"]
        )
        
        return chain_news
    
    async def build_temporal_context(
        self,
        query: str,
        user_profile: Optional[Dict] = None,
        max_chains: int = 5
    ) -> str:
        """
        Claude에 전달할 시계열 컨텍스트 구성
        """
        # 1. 관련 뉴스 검색
        search_results = await self.search_with_time_decay(query, limit=20)
        
        if not search_results:
            return "관련 뉴스를 찾을 수 없습니다."
        
        # 2. 상위 결과의 체인 확장
        all_chains = []
        seen_chain_ids = set()
        
        for news in search_results[:max_chains]:
            chain_id = news.get("topic_chain_id")
            if chain_id and chain_id not in seen_chain_ids:
                chain = await self.get_topic_chain(news["id"])
                all_chains.append({
                    "topic": news.get("title", "")[:50],
                    "chain": chain
                })
                seen_chain_ids.add(chain_id)
            elif not chain_id:
                all_chains.append({
                    "topic": news.get("title", "")[:50],
                    "chain": [news]
                })
        
        # 3. 컨텍스트 문자열 생성
        context_parts = []
        
        # 사용자 프로필 컨텍스트
        if user_profile:
            profile_str = f"""
### 사용자 정보
- 연령대: {user_profile.get('age_group', '미지정')}
- 지역: {user_profile.get('region', '미지정')}
- 주거형태: {user_profile.get('housing_type', '미지정')}
- 관심분야: {', '.join(user_profile.get('interests', []))}
"""
            context_parts.append(profile_str)
        
        # 뉴스 체인 컨텍스트
        for i, chain_data in enumerate(all_chains):
            chain = chain_data["chain"]
            context_parts.append(f"\n### 주제 {i+1}: {chain_data['topic']}")
            context_parts.append("(시간순 정렬 - 과거 → 현재)")
            
            for news in chain:
                pub_date = news["published_at"][:10]
                is_latest = "📌 [최신]" if news.get("is_latest_in_chain") else ""
                context_parts.append(f"""
[{pub_date}] {is_latest}
제목: {news['title']}
내용: {news.get('summary', news['content'][:500])}
출처: {news['source']}
ID: {news['id']}
""")
        
        return "\n".join(context_parts)
```

### 4.2 아티클 생성 서비스

```python
# backend/app/services/article_generator.py
import anthropic
from typing import Dict, List, Optional
from datetime import datetime
import json
from app.config import settings
from app.services.temporal_rag import TemporalRAG

class ArticleGenerator:
    def __init__(self):
        self.client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
        self.model = "claude-sonnet-4-5-20250514"
        self.rag = TemporalRAG()
    
    def get_system_prompt(self, difficulty: str) -> str:
        """난이도별 시스템 프롬프트"""
        
        base_prompt = """당신은 경제/정책 전문 저널리스트입니다.
여러 뉴스를 시간순으로 분석하여 기획 기사 스타일로 작성합니다.

## 작성 원칙
1. 항상 최신 정보를 기준으로 작성합니다.
2. 과거 정보는 "변경 이력" 또는 "이전에는~" 형태로만 언급합니다.
3. 정책 금액, 조건 등 구체적 수치는 반드시 최신 기사 기준으로 작성합니다.
4. 시간에 따른 변화가 있으면 명확히 정리합니다.
5. 각 정보의 출처(뉴스 ID)를 반드시 표시합니다.
"""
        
        difficulty_instructions = {
            "easy": """
## 난이도: 쉬움 (노년층/청소년용)
- 전문 용어 사용 금지, 쉬운 말로 풀어서 설명
- 핵심 내용만 간결하게
- "~이에요", "~해요" 체 사용
- 숫자는 "약 OO원" 형태로 반올림
- 실생활 비유 적극 활용
- 결론 및 행동 지침을 명확하게
""",
            "standard": """
## 난이도: 표준 (일반 성인용)
- 적절한 전문 용어 사용 가능
- 배경 맥락과 함께 설명
- "~입니다", "~습니다" 체 사용
- 정확한 수치 제공
- 독자 맞춤 인사이트 포함
""",
            "detailed": """
## 난이도: 상세 (전문가용)
- 전문 용어 자유롭게 사용
- 세부 조건, 예외 사항 포함
- 관련 법령, 제도 언급 가능
- 다양한 시나리오별 분석
- 심층적 맥락 설명
"""
        }
        
        output_format = """
## 출력 형식 (JSON)
{
    "title": "기사 제목",
    "summary": "1줄 요약 (50자 이내)",
    "sections": [
        {
            "title": "섹션 제목",
            "content": "섹션 내용",
            "source_news_ids": ["news_001", "news_002"],
            "timestamp_range": "2024.01 - 2024.03"
        }
    ],
    "personalized_insights": "사용자 맞춤 인사이트 (해당 시에만)",
    "key_changes": ["핵심 변화 1", "핵심 변화 2"],
    "action_items": ["독자 액션 1", "독자 액션 2"]
}
"""
        
        return base_prompt + difficulty_instructions.get(difficulty, difficulty_instructions["standard"]) + output_format
    
    async def generate_article(
        self,
        query: str,
        user_profile: Optional[Dict] = None,
        difficulty: str = "standard"
    ) -> Dict:
        """
        타임라인 스타일 아티클 생성
        """
        # 1. 시계열 컨텍스트 구성
        temporal_context = await self.rag.build_temporal_context(
            query=query,
            user_profile=user_profile
        )
        
        # 2. 검색된 뉴스 수 계산 (AI 프로세스 투명성)
        search_results = await self.rag.search_with_time_decay(query, limit=50)
        
        # 3. Claude API 호출
        system_prompt = self.get_system_prompt(difficulty)
        
        user_message = f"""
## 주제
{query}

## 뉴스 데이터 (시간순)
{temporal_context}

## 요청
위 뉴스들을 바탕으로 "{query}"에 대한 타임라인 기획 기사를 작성해주세요.
반드시 최신 정보를 기준으로 하고, 과거와 달라진 점이 있으면 명시해주세요.
JSON 형식으로 출력해주세요.
"""
        
        response = self.client.messages.create(
            model=self.model,
            max_tokens=4096,
            system=system_prompt,
            messages=[{"role": "user", "content": user_message}]
        )
        
        # 4. JSON 파싱
        response_text = response.content[0].text
        
        # JSON 블록 추출
        if "```json" in response_text:
            json_str = response_text.split("```json")[1].split("```")[0]
        elif "```" in response_text:
            json_str = response_text.split("```")[1].split("```")[0]
        else:
            json_str = response_text
        
        article_data = json.loads(json_str.strip())
        
        # 5. 아티클 객체 생성
        source_news_ids = []
        for section in article_data.get("sections", []):
            source_news_ids.extend(section.get("source_news_ids", []))
        source_news_ids = list(set(source_news_ids))
        
        article = {
            "id": f"article_{datetime.now().strftime('%Y%m%d%H%M%S')}",
            **article_data,
            "topic": query,
            "source_news_ids": source_news_ids,
            "difficulty": difficulty,
            "ai_process": {
                "searched_news": len(search_results),
                "used_news": len(source_news_ids),
                "model": self.model
            },
            "generated_at": datetime.now().isoformat(),
            "news_date_range": self._get_date_range(search_results)
        }
        
        return article
    
    def _get_date_range(self, news_list: List[Dict]) -> str:
        if not news_list:
            return ""
        dates = [n["published_at"][:10] for n in news_list]
        return f"{min(dates)} - {max(dates)}"
```

### 4.3 투자 시그널 분석 서비스

```python
# backend/app/services/investment_analyzer.py
import anthropic
from typing import Dict, List
from datetime import datetime
import json
from app.config import settings
from app.services.temporal_rag import TemporalRAG
from app.models.investment import SignalType, IndustrySummary, IndustryDetail, ETFInfo

# 산업별 키워드 매핑
INDUSTRY_KEYWORDS = {
    "semiconductor": ["반도체", "D램", "낸드", "HBM", "파운드리", "SK하이닉스", "삼성전자", "메모리"],
    "battery": ["이차전지", "배터리", "전기차", "LG에너지", "삼성SDI", "SK온", "리튬", "양극재"],
    "construction": ["건설", "주택", "아파트", "분양", "재개발", "재건축", "부동산"],
    "bio": ["바이오", "제약", "신약", "임상", "헬스케어", "의료"],
    "it": ["IT", "통신", "소프트웨어", "클라우드", "AI", "데이터센터"],
    "auto": ["자동차", "현대차", "기아", "전기차", "자율주행"],
    "finance": ["금융", "은행", "보험", "증권", "핀테크"],
    "energy": ["에너지", "원전", "태양광", "풍력", "수소"]
}

INDUSTRY_KR = {
    "semiconductor": "반도체",
    "battery": "이차전지",
    "construction": "건설",
    "bio": "바이오",
    "it": "IT/통신",
    "auto": "자동차",
    "finance": "금융",
    "energy": "에너지"
}

# 산업별 대표 ETF (실제 데이터로 교체 필요)
INDUSTRY_ETFS = {
    "semiconductor": [
        {"name": "KODEX AI반도체핵심장비", "ticker": "471290", "top_holdings": ["SK하이닉스", "삼성전자", "한미반도체"]},
        {"name": "TIGER 반도체", "ticker": "091160", "top_holdings": ["삼성전자", "SK하이닉스", "DB하이텍"]},
    ],
    "battery": [
        {"name": "KODEX 이차전지산업", "ticker": "305720", "top_holdings": ["LG에너지솔루션", "삼성SDI", "에코프로비엠"]},
        {"name": "TIGER 2차전지테마", "ticker": "305540", "top_holdings": ["LG화학", "삼성SDI", "SK이노베이션"]},
    ],
    "construction": [
        {"name": "KODEX 건설", "ticker": "117700", "top_holdings": ["삼성물산", "현대건설", "대우건설"]},
    ],
}

class InvestmentAnalyzer:
    def __init__(self):
        self.client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
        self.model = "claude-sonnet-4-5-20250514"
        self.rag = TemporalRAG()
    
    async def analyze_industry_signal(
        self,
        industry: str,
        days_back: int = 7
    ) -> Dict:
        """
        산업별 뉴스 시그널 분석
        """
        keywords = INDUSTRY_KEYWORDS.get(industry, [])
        query = " ".join(keywords[:3])  # 상위 3개 키워드로 검색
        
        # 1. 관련 뉴스 검색
        news_list = await self.rag.search_with_time_decay(
            query=query,
            days_back=days_back,
            limit=30,
            industry=industry
        )
        
        if not news_list:
            return {
                "signal": SignalType.NEUTRAL,
                "confidence": 0,
                "news_count": 0
            }
        
        # 2. 감성 분석 프롬프트
        news_texts = "\n".join([
            f"[{n['published_at'][:10]}] {n['title']}: {n.get('summary', n['content'][:200])}"
            for n in news_list[:20]
        ])
        
        response = self.client.messages.create(
            model=self.model,
            max_tokens=1024,
            system="""당신은 금융 뉴스 분석가입니다. 
뉴스들을 분석하여 해당 산업의 투자 시그널을 판단합니다.

출력 형식 (JSON):
{
    "signal": "positive" | "negative" | "neutral",
    "confidence": 0.0 ~ 1.0,
    "positive_count": 숫자,
    "negative_count": 숫자,
    "neutral_count": 숫자,
    "key_headline": "가장 영향력 있는 헤드라인",
    "summary": "30자 이내 요약",
    "key_factors": ["요인1", "요인2", "요인3"]
}
""",
            messages=[{
                "role": "user",
                "content": f"다음 {INDUSTRY_KR.get(industry, industry)} 관련 뉴스들의 투자 시그널을 분석해주세요:\n\n{news_texts}"
            }]
        )
        
        # 3. 결과 파싱
        response_text = response.content[0].text
        if "```json" in response_text:
            json_str = response_text.split("```json")[1].split("```")[0]
        else:
            json_str = response_text
        
        analysis = json.loads(json_str.strip())
        
        return {
            "industry": industry,
            "industry_kr": INDUSTRY_KR.get(industry, industry),
            "signal": SignalType(analysis["signal"]),
            "confidence": analysis["confidence"],
            "news_count": len(news_list),
            "positive_count": analysis.get("positive_count", 0),
            "negative_count": analysis.get("negative_count", 0),
            "neutral_count": analysis.get("neutral_count", 0),
            "headline": analysis.get("key_headline", news_list[0]["title"]),
            "summary": analysis.get("summary", ""),
            "key_factors": analysis.get("key_factors", []),
            "news_list": news_list
        }
    
    async def get_industry_overview(self) -> List[IndustrySummary]:
        """
        모든 산업의 시그널 개요
        """
        summaries = []
        
        for industry in INDUSTRY_KEYWORDS.keys():
            try:
                analysis = await self.analyze_industry_signal(industry, days_back=7)
                
                # 트렌드 결정 (긍정 비율 기반)
                total = analysis["positive_count"] + analysis["negative_count"] + analysis["neutral_count"]
                if total > 0:
                    positive_ratio = analysis["positive_count"] / total
                    if positive_ratio > 0.6:
                        trend = "up"
                    elif positive_ratio < 0.4:
                        trend = "down"
                    else:
                        trend = "stable"
                else:
                    trend = "stable"
                
                summaries.append(IndustrySummary(
                    industry=industry,
                    industry_kr=analysis["industry_kr"],
                    signal=analysis["signal"],
                    signal_reason=f"호재 뉴스 {int(analysis['positive_count'] / max(total, 1) * 100)}%" if analysis["signal"] == SignalType.POSITIVE else f"악재 뉴스 {int(analysis['negative_count'] / max(total, 1) * 100)}%",
                    news_count=analysis["news_count"],
                    trend=trend,
                    headline=analysis["headline"]
                ))
            except Exception as e:
                print(f"Error analyzing {industry}: {e}")
                continue
        
        return summaries
    
    async def get_industry_detail(self, industry: str) -> IndustryDetail:
        """
        산업 상세 분석 + ETF 정보
        """
        analysis = await self.analyze_industry_signal(industry, days_back=30)
        
        # 타임라인 구성
        news_by_date = {}
        for news in analysis["news_list"]:
            date = news["published_at"][:10]
            if date not in news_by_date:
                news_by_date[date] = []
            news_by_date[date].append(news)
        
        timeline = [
            {"date": date, "news": news}
            for date, news in sorted(news_by_date.items())
        ]
        
        # ETF 정보 (시그널 반영)
        etfs = []
        for etf_data in INDUSTRY_ETFS.get(industry, []):
            etfs.append(ETFInfo(
                name=etf_data["name"],
                ticker=etf_data["ticker"],
                signal=analysis["signal"],
                return_1m=None,  # 실제 구현 시 API 연동
                top_holdings=etf_data["top_holdings"],
                info_url=f"https://finance.naver.com/item/main.naver?code={etf_data['ticker']}"
            ))
        
        return IndustryDetail(
            industry=industry,
            industry_kr=analysis["industry_kr"],
            signal=analysis["signal"],
            ai_summary=analysis["summary"],
            key_points=analysis["key_factors"],
            news_timeline=timeline,
            related_etfs=etfs,
            sentiment_stats={
                "positive": analysis["positive_count"],
                "negative": analysis["negative_count"],
                "neutral": analysis["neutral_count"]
            }
        )
```

### 4.4 Action 매처 서비스

```python
# backend/app/services/action_matcher.py
import anthropic
from typing import Dict, List
from datetime import datetime, date
import json
from app.config import settings
from app.models.action import Action, ActionStatus, ChecklistItem

# 정책 DB (실제로는 DB 또는 외부 API에서 로드)
POLICY_DB = [
    {
        "id": "action_001",
        "title": "청년월세 한시 특별지원",
        "description": "청년의 주거비 부담 완화를 위한 월세 지원 사업",
        "action_type": "POLICY_APPLICATION",
        "eligibility_criteria": {
            "age_group": ["20대", "30대"],
            "housing_type": ["월세"],
            "income_level": ["3천만원 미만", "3천-5천만원", "5천-7천만원"]
        },
        "benefit_amount": "월 최대 20만원 (12개월)",
        "benefit_description": "총 최대 240만원 지원",
        "deadline": "2025-02-28",
        "application_url": "https://www.bokjiro.go.kr/",
        "required_documents": ["주민등록등본", "소득확인서류", "임대차계약서 사본", "통장 사본"]
    },
    {
        "id": "action_002",
        "title": "청년도약계좌",
        "description": "청년의 자산형성을 위한 정부 지원 적금",
        "action_type": "POLICY_APPLICATION",
        "eligibility_criteria": {
            "age_group": ["20대", "30대"],
            "employment_status": ["직장인", "자영업"],
            "income_level": ["3천만원 미만", "3천-5천만원", "5천-7천만원"]
        },
        "benefit_amount": "3년 후 최대 5,000만원",
        "benefit_description": "정부 기여금 + 이자 포함",
        "deadline": "2025-12-31",
        "application_url": "https://www.kinfa.or.kr/",
        "required_documents": ["신분증", "소득증빙서류", "재직증명서"]
    },
    {
        "id": "action_003",
        "title": "청년 구직활동지원금",
        "description": "미취업 청년의 구직활동 지원",
        "action_type": "POLICY_APPLICATION",
        "eligibility_criteria": {
            "age_group": ["20대", "30대"],
            "employment_status": ["구직중", "학생"],
            "income_level": ["3천만원 미만", "3천-5천만원"]
        },
        "benefit_amount": "월 50만원 (6개월)",
        "benefit_description": "총 최대 300만원 지원",
        "deadline": "2025-06-30",
        "application_url": "https://www.work.go.kr/",
        "required_documents": ["주민등록등본", "구직등록증", "소득증빙서류"]
    }
]

class ActionMatcher:
    def __init__(self):
        self.client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
        self.model = "claude-sonnet-4-5-20250514"
    
    async def match_actions(
        self,
        user_profile: Dict
    ) -> Dict:
        """
        사용자 프로필 기반 Action 매칭
        """
        # 1. 기본 필터링 (규칙 기반)
        candidates = []
        for policy in POLICY_DB:
            score, reasons = self._calculate_match_score(policy, user_profile)
            if score > 0:
                candidates.append({
                    **policy,
                    "match_score": score,
                    "match_reasons": reasons
                })
        
        # 2. Claude로 상세 분석 (선택적)
        if candidates:
            candidates = await self._refine_with_claude(candidates, user_profile)
        
        # 3. 점수순 정렬
        candidates.sort(key=lambda x: x["match_score"], reverse=True)
        
        # 4. 마감일 D-Day 계산 및 상태 설정
        today = date.today()
        for c in candidates:
            if c.get("deadline"):
                deadline = datetime.strptime(c["deadline"], "%Y-%m-%d").date()
                c["deadline_d_day"] = (deadline - today).days
                
                if c["deadline_d_day"] < 0:
                    c["status"] = ActionStatus.EXPIRED
                elif c["deadline_d_day"] <= 30:
                    c["status"] = ActionStatus.DEADLINE_SOON
                else:
                    c["status"] = ActionStatus.AVAILABLE
        
        # 5. 총 잠재 혜택 계산
        total_benefit = self._calculate_total_benefit(candidates)
        
        return {
            "recommendations": candidates,
            "total_potential_benefit": total_benefit
        }
    
    def _calculate_match_score(self, policy: Dict, user_profile: Dict) -> tuple:
        """
        규칙 기반 매칭 점수 계산
        """
        criteria = policy.get("eligibility_criteria", {})
        score = 0
        max_score = len(criteria)
        reasons = []
        
        # 나이 조건
        if "age_group" in criteria:
            if user_profile.get("age_group") in criteria["age_group"]:
                score += 1
                reasons.append(f"{user_profile.get('age_group')} 조건 충족")
        
        # 주거 형태
        if "housing_type" in criteria:
            if user_profile.get("housing_type") in criteria["housing_type"]:
                score += 1
                reasons.append(f"{user_profile.get('housing_type')} 조건 충족")
        
        # 소득 수준
        if "income_level" in criteria:
            if user_profile.get("income_level") in criteria["income_level"]:
                score += 1
                reasons.append("소득 조건 충족")
        
        # 고용 상태
        if "employment_status" in criteria:
            if user_profile.get("employment_status") in criteria["employment_status"]:
                score += 1
                reasons.append(f"{user_profile.get('employment_status')} 조건 충족")
        
        # 정규화 점수
        normalized_score = score / max_score if max_score > 0 else 0
        
        return normalized_score, reasons
    
    async def _refine_with_claude(
        self,
        candidates: List[Dict],
        user_profile: Dict
    ) -> List[Dict]:
        """
        Claude로 매칭 결과 정교화
        """
        # 간단한 경우 스킵
        if len(candidates) <= 3:
            return candidates
        
        response = self.client.messages.create(
            model=self.model,
            max_tokens=1024,
            system="""당신은 정책/복지 전문 상담사입니다.
사용자 프로필과 정책 목록을 분석하여 우선순위를 조정합니다.

출력 형식 (JSON):
{
    "rankings": [
        {"id": "action_001", "priority_adjustment": 0.1, "reason": "이유"}
    ]
}
""",
            messages=[{
                "role": "user",
                "content": f"""
사용자: {json.dumps(user_profile, ensure_ascii=False)}
후보 정책: {json.dumps([{"id": c["id"], "title": c["title"], "score": c["match_score"]} for c in candidates], ensure_ascii=False)}

우선순위 조정이 필요하면 알려주세요.
"""
            }]
        )
        
        # 조정 적용 (간략화)
        return candidates
    
    def _calculate_total_benefit(self, candidates: List[Dict]) -> str:
        """
        총 잠재 혜택 계산 (간략화)
        """
        # 실제 구현에서는 금액 파싱 필요
        total = 0
        for c in candidates:
            if c.get("status") != ActionStatus.EXPIRED:
                # 간단한 파싱 예시
                amount_str = c.get("benefit_amount", "")
                if "240만원" in amount_str:
                    total += 2400000
                elif "5,000만원" in amount_str:
                    total += 50000000
                elif "300만원" in amount_str:
                    total += 3000000
        
        if total >= 10000000:
            return f"약 {total // 10000000}천만원 이상"
        elif total >= 1000000:
            return f"약 {total // 10000}만원"
        else:
            return "산정 중"
    
    async def generate_checklist(
        self,
        action_id: str,
        user_profile: Dict
    ) -> List[ChecklistItem]:
        """
        Action별 체크리스트 생성
        """
        # 정책 찾기
        policy = next((p for p in POLICY_DB if p["id"] == action_id), None)
        if not policy:
            return []
        
        # 기본 체크리스트 생성
        checklist = []
        for i, doc in enumerate(policy.get("required_documents", [])):
            how_to_get = self._get_document_guide(doc)
            checklist.append(ChecklistItem(
                id=f"check_{action_id}_{i}",
                title=f"{doc} 준비",
                description=None,
                how_to_get=how_to_get,
                required=True,
                is_completed=False
            ))
        
        return checklist
    
    def _get_document_guide(self, doc_name: str) -> str:
        """
        서류별 발급 안내
        """
        guides = {
            "주민등록등본": "정부24(gov.kr)에서 무료 발급 가능",
            "소득확인서류": "국세청 홈택스에서 발급",
            "임대차계약서 사본": "현재 거주 중인 집의 계약서 사본 준비",
            "통장 사본": "지원금 수령용 본인 명의 계좌",
            "신분증": "주민등록증 또는 운전면허증",
            "재직증명서": "회사 인사팀에 요청",
            "구직등록증": "워크넷(work.go.kr)에서 발급"
        }
        return guides.get(doc_name, "관련 기관에 문의")
```

---

## 5. 프론트엔드 구현

### 5.1 프로젝트 구조 설정

```bash
# Next.js 프로젝트 생성
npx create-next-app@14 frontend --typescript --tailwind --eslint --app --src-dir

# shadcn/ui 설치
cd frontend
npx shadcn-ui@latest init
npx shadcn-ui@latest add button card input badge dialog skeleton tabs scroll-area separator
```

### 5.2 타입 정의

```typescript
// frontend/src/types/index.ts

// 사용자
export interface UserProfile {
  id: string;
  userId?: string;
  ageGroup?: AgeGroup;
  region?: string;
  housingType?: string;
  incomeLevel?: string;
  employmentStatus?: string;
  interests: string[];
  investmentInterests: string[];
  preferredDifficulty: DifficultyLevel;
}

export type AgeGroup = '10대' | '20대' | '30대' | '40대' | '50대' | '60대 이상';
export type DifficultyLevel = 'easy' | 'standard' | 'detailed';

// 뉴스
export interface News {
  id: string;
  title: string;
  content: string;
  summary?: string;
  publishedAt: string;
  source: string;
  category: string;
  industry?: string;
  keywords: string[];
  url: string;
  topicChainId?: string;
  isLatestInChain: boolean;
  sentiment?: 'positive' | 'negative' | 'neutral';
}

export interface NewsCluster {
  clusterId: string;
  topic: string;
  newsIds: string[];
  newsCount: number;
  dateRange: string;
  latestNews: News;
}

// 아티클
export interface Article {
  id: string;
  title: string;
  summary: string;
  sections: ArticleSection[];
  aiProcess?: {
    searchedNews: number;
    usedNews: number;
    model: string;
  };
  personalizedInsights?: string;
  difficulty: DifficultyLevel;
  topic: string;
  sourceNewsIds: string[];
  newsDateRange: string;
  generatedAt: string;
}

export interface ArticleSection {
  title: string;
  content: string;
  sourceNewsIds: string[];
  timestampRange?: string;
}

// Action
export interface Action {
  id: string;
  title: string;
  description: string;
  actionType: string;
  benefitAmount?: string;
  benefitDescription?: string;
  deadline?: string;
  deadlineDDay?: number;
  applicationUrl?: string;
  checklist: ChecklistItem[];
  requiredDocuments: string[];
  matchScore?: number;
  matchReasons: string[];
  relatedNewsIds: string[];
  status: 'available' | 'deadline_soon' | 'expired' | 'not_eligible';
}

export interface ChecklistItem {
  id: string;
  title: string;
  description?: string;
  howToGet?: string;
  required: boolean;
  isCompleted: boolean;
}

// 투자
export interface IndustrySummary {
  industry: string;
  industryKr: string;
  signal: 'positive' | 'negative' | 'neutral';
  signalReason: string;
  newsCount: number;
  trend: 'up' | 'down' | 'stable';
  headline: string;
}

export interface IndustryDetail {
  industry: string;
  industryKr: string;
  signal: 'positive' | 'negative' | 'neutral';
  aiSummary: string;
  keyPoints: string[];
  newsTimeline: { date: string; news: News[] }[];
  relatedEtfs: ETFInfo[];
  sentimentStats: {
    positive: number;
    negative: number;
    neutral: number;
  };
}

export interface ETFInfo {
  name: string;
  ticker: string;
  signal: 'positive' | 'negative' | 'neutral';
  return1m?: string;
  return3m?: string;
  description?: string;
  topHoldings: string[];
  infoUrl?: string;
}

// API 응답
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}
```

### 5.3 API 클라이언트

```typescript
// frontend/src/lib/api.ts

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  const data = await response.json();
  return data;
}

// 뉴스 API
export const newsApi = {
  search: (query: string, options?: { daysBack?: number; category?: string; limit?: number }) =>
    fetchApi<ApiResponse<{ news: News[]; clusters: NewsCluster[] }>>(
      `/api/news/search?q=${encodeURIComponent(query)}&days_back=${options?.daysBack || 30}&limit=${options?.limit || 20}${options?.category ? `&category=${options.category}` : ''}`
    ),

  getClusterTimeline: (clusterId: string) =>
    fetchApi<ApiResponse<{ clusterId: string; topic: string; timeline: any[] }>>(
      `/api/news/cluster/${clusterId}`
    ),

  getTrending: (limit = 10) =>
    fetchApi<ApiResponse<{ trending: any[] }>>(`/api/news/trending?limit=${limit}`),
};

// 아티클 API
export const articleApi = {
  generate: (params: { clusterId?: string; query?: string; userId?: string; difficulty?: string }) =>
    fetchApi<ApiResponse<{ article: Article; sources: News[] }>>('/api/article/generate', {
      method: 'POST',
      body: JSON.stringify(params),
    }),

  get: (articleId: string) =>
    fetchApi<ApiResponse<Article>>(`/api/article/${articleId}`),
};

// Action API
export const actionApi = {
  getRecommendations: (userId: string) =>
    fetchApi<ApiResponse<{ recommendations: Action[]; totalPotentialBenefit: string }>>(
      `/api/action/recommendations?user_id=${userId}`
    ),

  getDetail: (actionId: string, userId?: string) =>
    fetchApi<ApiResponse<{ action: Action; relatedArticles: Article[] }>>(
      `/api/action/${actionId}${userId ? `?user_id=${userId}` : ''}`
    ),

  start: (actionId: string, userId: string) =>
    fetchApi<ApiResponse<any>>(`/api/action/${actionId}/start`, {
      method: 'POST',
      body: JSON.stringify({ user_id: userId }),
    }),

  updateChecklist: (actionId: string, itemId: string, userId: string, isCompleted: boolean) =>
    fetchApi<ApiResponse<any>>(`/api/action/${actionId}/checklist/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify({ user_id: userId, is_completed: isCompleted }),
    }),
};

// 투자 API
export const investmentApi = {
  getIndustries: () =>
    fetchApi<ApiResponse<{ industries: IndustrySummary[] }>>('/api/investment/industries'),

  getIndustryDetail: (industry: string) =>
    fetchApi<ApiResponse<IndustryDetail>>(`/api/investment/industry/${industry}`),

  getEtfs: (industry: string) =>
    fetchApi<ApiResponse<{ etfs: ETFInfo[] }>>(`/api/investment/etf/${industry}`),
};

// 사용자 API
export const userApi = {
  onboarding: (data: any) =>
    fetchApi<ApiResponse<UserProfile>>('/api/user/onboarding', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getProfile: (userId: string) =>
    fetchApi<ApiResponse<UserProfile>>(`/api/user/${userId}/profile`),

  updateProfile: (userId: string, updates: Partial<UserProfile>) =>
    fetchApi<ApiResponse<UserProfile>>(`/api/user/${userId}/profile`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }),

  getFeed: (userId: string, limit = 20) =>
    fetchApi<ApiResponse<any>>(`/api/user/${userId}/feed?limit=${limit}`),
};
```

### 5.4 핵심 컴포넌트 예시

```tsx
// frontend/src/components/investment/IndustryCard.tsx
'use client';

import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import type { IndustrySummary } from '@/types';

interface IndustryCardProps {
  industry: IndustrySummary;
}

export function IndustryCard({ industry }: IndustryCardProps) {
  const signalConfig = {
    positive: {
      color: 'bg-green-100 text-green-700 border-green-200',
      icon: <TrendingUp className="w-4 h-4" />,
      label: '긍정',
    },
    negative: {
      color: 'bg-red-100 text-red-700 border-red-200',
      icon: <TrendingDown className="w-4 h-4" />,
      label: '부정',
    },
    neutral: {
      color: 'bg-gray-100 text-gray-700 border-gray-200',
      icon: <Minus className="w-4 h-4" />,
      label: '중립',
    },
  };

  const config = signalConfig[industry.signal];
  const trendIcon = {
    up: <TrendingUp className="w-4 h-4 text-green-500" />,
    down: <TrendingDown className="w-4 h-4 text-red-500" />,
    stable: <Minus className="w-4 h-4 text-gray-400" />,
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
    >
      <Link href={`/investment/${industry.industry}`}>
        <Card className={`cursor-pointer hover:shadow-md transition-shadow border-l-4 ${
          industry.signal === 'positive' ? 'border-l-green-500' :
          industry.signal === 'negative' ? 'border-l-red-500' : 'border-l-gray-400'
        }`}>
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-2">
                <CardTitle className="text-lg">{industry.industryKr}</CardTitle>
                {trendIcon[industry.trend]}
              </div>
              <Badge className={config.color}>
                {config.icon}
                <span className="ml-1">{config.label}</span>
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-2 line-clamp-2">
              {industry.headline}
            </p>
            <div className="flex justify-between items-center text-xs text-gray-500">
              <span>관련 뉴스 {industry.newsCount}건</span>
              <span className="flex items-center">
                {industry.signalReason}
                <ChevronRight className="w-4 h-4 ml-1" />
              </span>
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}
```

```tsx
// frontend/src/components/action/ActionChecklist.tsx
'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  HelpCircle,
  FileText,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { ChecklistItem } from '@/types';

interface ActionChecklistProps {
  actionTitle: string;
  items: ChecklistItem[];
  applicationUrl: string;
  onItemToggle: (itemId: string, isCompleted: boolean) => void;
}

export function ActionChecklist({
  actionTitle,
  items,
  applicationUrl,
  onItemToggle,
}: ActionChecklistProps) {
  const completedCount = items.filter((item) => item.isCompleted).length;
  const requiredItems = items.filter((item) => item.required);
  const allRequiredCompleted = requiredItems.every((item) => item.isCompleted);
  const progress = (completedCount / items.length) * 100;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{actionTitle} - 신청 체크리스트</span>
          <span className="text-sm font-normal text-gray-500">
            {completedCount}/{items.length} 완료
          </span>
        </CardTitle>
        <Progress value={progress} className="mt-2" />
      </CardHeader>

      <CardContent className="space-y-3">
        {items.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className={`flex items-start gap-3 p-3 rounded-lg border transition-colors ${
              item.isCompleted
                ? 'bg-green-50 border-green-200'
                : 'bg-white border-gray-200 hover:border-gray-300'
            }`}
          >
            <button
              onClick={() => onItemToggle(item.id, !item.isCompleted)}
              className="mt-0.5 transition-transform hover:scale-110"
            >
              {item.isCompleted ? (
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              ) : (
                <Circle className="w-5 h-5 text-gray-300" />
              )}
            </button>

            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span
                  className={`font-medium ${
                    item.isCompleted ? 'text-green-700 line-through' : ''
                  }`}
                >
                  {item.title}
                </span>
                {item.required && (
                  <span className="text-xs text-red-500 font-medium">필수</span>
                )}
                {item.howToGet && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <HelpCircle className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="max-w-xs">{item.howToGet}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
              </div>
              {item.description && (
                <p className="text-sm text-gray-500 mt-1">{item.description}</p>
              )}
            </div>

            <FileText className="w-4 h-4 text-gray-400" />
          </motion.div>
        ))}

        <div className="pt-4 border-t mt-4">
          <Button
            onClick={() => window.open(applicationUrl, '_blank')}
            disabled={!allRequiredCompleted}
            className="w-full"
          >
            {allRequiredCompleted ? (
              <>
                신청 페이지로 이동
                <ExternalLink className="ml-2 w-4 h-4" />
              </>
            ) : (
              '필수 항목을 모두 완료해주세요'
            )}
          </Button>

          {!allRequiredCompleted && (
            <p className="text-xs text-center text-gray-500 mt-2">
              필수 항목 {requiredItems.filter((i) => !i.isCompleted).length}개 남음
            </p>
          )}
        </div>

        <p className="text-xs text-gray-400 text-center">
          ⚠️ 본 서비스는 정보 제공 목적이며, 최종 자격 여부는 신청 기관에서 확인됩니다.
        </p>
      </CardContent>
    </Card>
  );
}
```

---

## 6. 샘플 데이터

### 6.1 뉴스 샘플 (backend/data/sample_news.json)

```json
[
  {
    "id": "news_001",
    "title": "청년 월세 지원금 월 30만원 유지...소득 기준은 완화",
    "content": "정부가 2024년 청년 월세 지원 사업을 발표했다. 월 최대 30만원까지 지원하며, 소득 기준이 중위소득 60%에서 70%로 완화됐다. 청년 주거 안정을 위한 정부의 지속적인 노력이 이어지고 있다.",
    "summary": "2024년 청년 월세 지원금 월 30만원 유지, 소득 기준 중위소득 70%로 완화",
    "published_at": "2024-01-15T09:00:00Z",
    "source": "매일경제",
    "category": "정책",
    "keywords": ["청년", "월세", "지원금", "복지"],
    "url": "https://www.mk.co.kr/news/economy/1",
    "industry": null,
    "entities": ["국토교통부", "기획재정부"],
    "topic_chain_id": "chain_youth_rent_001",
    "is_latest_in_chain": false,
    "sentiment": "positive"
  },
  {
    "id": "news_002",
    "title": "청년 월세 지원, 3월부터 50만원으로 확대",
    "content": "기획재정부는 청년 월세 지원금을 3월부터 월 50만원으로 확대한다고 발표했다. 지원 대상도 확대되어 더 많은 청년들이 혜택을 받을 수 있게 됐다.",
    "summary": "청년 월세 지원금 3월부터 월 50만원으로 확대 예정",
    "published_at": "2024-03-01T10:30:00Z",
    "source": "매일경제",
    "category": "정책",
    "keywords": ["청년", "월세", "지원금", "확대"],
    "url": "https://www.mk.co.kr/news/economy/2",
    "industry": null,
    "entities": ["기획재정부"],
    "topic_chain_id": "chain_youth_rent_001",
    "is_latest_in_chain": false,
    "sentiment": "positive"
  },
  {
    "id": "news_003",
    "title": "청년 월세 지원 조건 완화, 1인가구도 신청 가능",
    "content": "국토교통부가 청년 월세 지원 사업의 신청 조건을 대폭 완화했다. 기존 무주택 세대주 요건이 사라지고 1인 가구도 신청이 가능해졌다. 6월부터 시행된다.",
    "summary": "청년 월세 지원 1인가구 신청 가능, 무주택 세대주 요건 폐지",
    "published_at": "2024-06-15T14:00:00Z",
    "source": "매일경제",
    "category": "정책",
    "keywords": ["청년", "월세", "지원", "1인가구"],
    "url": "https://www.mk.co.kr/news/economy/3",
    "industry": null,
    "entities": ["국토교통부"],
    "topic_chain_id": "chain_youth_rent_001",
    "is_latest_in_chain": true,
    "sentiment": "positive"
  },
  {
    "id": "news_004",
    "title": "반도체 최호황기 … D램 값 폭등으로 SK하이닉스·삼성전자 연일 신고가",
    "content": "AI 서버 수요 급증으로 D램 가격이 3개월 연속 상승하고 있다. SK하이닉스와 삼성전자 주가가 연일 신고가를 경신 중이다. HBM(고대역폭메모리) 수요가 핵심 동력이다.",
    "summary": "AI 수요로 D램 가격 폭등, 반도체 업종 최호황기 진입",
    "published_at": "2025-01-10T09:30:00Z",
    "source": "매일경제",
    "category": "산업",
    "keywords": ["반도체", "D램", "SK하이닉스", "삼성전자", "HBM"],
    "url": "https://www.mk.co.kr/news/industry/1",
    "industry": "semiconductor",
    "entities": ["SK하이닉스", "삼성전자", "엔비디아"],
    "topic_chain_id": "chain_semi_001",
    "is_latest_in_chain": true,
    "sentiment": "positive"
  },
  {
    "id": "news_005",
    "title": "이차전지 악재… 연이은 공급 계약 해지",
    "content": "국내 이차전지 업체들의 공급 계약 해지가 잇따르고 있다. 글로벌 전기차 수요 둔화와 중국 업체와의 가격 경쟁이 원인으로 분석된다.",
    "summary": "이차전지 업계 공급 계약 해지 잇따라, 전기차 수요 둔화 영향",
    "published_at": "2025-01-12T11:00:00Z",
    "source": "매일경제",
    "category": "산업",
    "keywords": ["이차전지", "배터리", "전기차", "공급계약"],
    "url": "https://www.mk.co.kr/news/industry/2",
    "industry": "battery",
    "entities": ["LG에너지솔루션", "삼성SDI"],
    "topic_chain_id": "chain_battery_001",
    "is_latest_in_chain": true,
    "sentiment": "negative"
  }
]
```

---

## 7. 실행 방법

### 7.1 로컬 개발 환경

```bash
# 1. 저장소 클론
git clone https://github.com/your-org/news-to-action.git
cd news-to-action

# 2. 환경 변수 설정
cp .env.example .env
# .env 파일 편집하여 API 키 입력

# 3. Docker로 Qdrant 실행
docker-compose up -d qdrant

# 4. Backend 실행
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python scripts/init_vectordb.py  # Vector DB 초기화
python scripts/seed_news.py      # 샘플 데이터 로드
uvicorn app.main:app --reload --port 8000

# 5. Frontend 실행 (새 터미널)
cd frontend
npm install
npm run dev
```

### 7.2 Docker Compose 전체 실행

```yaml
# docker-compose.yml
version: '3.8'

services:
  qdrant:
    image: qdrant/qdrant:latest
    ports:
      - "6333:6333"
    volumes:
      - qdrant_data:/qdrant/storage

  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
      - VOYAGE_API_KEY=${VOYAGE_API_KEY}
      - QDRANT_URL=http://qdrant:6333
      - SUPABASE_URL=${SUPABASE_URL}
      - SUPABASE_ANON_KEY=${SUPABASE_ANON_KEY}
    depends_on:
      - qdrant
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://localhost:8000
    depends_on:
      - backend

volumes:
  qdrant_data:
```

```bash
# 전체 실행
docker-compose up --build
```

---

## 8. Claude Code 실행 지침

이 문서를 Claude Code에 전달할 때 사용할 프롬프트:

```
이 기술 스펙 문서를 읽고 News to Action 프로젝트의 PoC를 구현해주세요.

우선순위:
1. Backend: FastAPI 구조 설정 + 뉴스 검색 API + 아티클 생성 API
2. Frontend: Next.js 설정 + 메인 페이지 + 피드 페이지
3. 데이터: Qdrant 초기화 + 샘플 뉴스 데이터 로드

구현 순서:
1. 폴더 구조 생성
2. Backend 의존성 설치 및 main.py 작성
3. 핵심 서비스 (temporal_rag.py, article_generator.py) 구현
4. API 라우터 구현
5. Frontend 설정 및 핵심 페이지 구현
6. 연동 테스트

제약 사항:
- 환경 변수는 .env.example로 제공
- 실제 API 키 없이도 목업 데이터로 동작하도록 fallback 구현
- TypeScript strict 모드 사용
- Tailwind CSS만 사용 (추가 CSS 라이브러리 X)
```

---

**이 문서는 Claude Code가 one-shot으로 PoC를 생성할 수 있도록 설계되었습니다.**
