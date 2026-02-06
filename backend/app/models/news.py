from pydantic import BaseModel
from typing import Optional, List
from enum import Enum


class NewsCategory(str, Enum):
    ECONOMY = "경제"
    POLICY = "정책"
    REAL_ESTATE = "부동산"
    INDUSTRY = "산업"
    MARKET = "마켓"


class Sentiment(str, Enum):
    POSITIVE = "positive"
    NEGATIVE = "negative"
    NEUTRAL = "neutral"


class SentimentSummary(BaseModel):
    positive: int = 0
    negative: int = 0
    neutral: int = 0


class News(BaseModel):
    id: str
    title: str
    content: str
    summary: Optional[str] = None
    published_at: str
    source: str = "매일경제"
    category: str
    sub_category: Optional[str] = None
    keywords: List[str] = []
    url: str
    industry: Optional[str] = None
    entities: List[str] = []
    topic_chain_id: Optional[str] = None
    is_latest_in_chain: bool = False
    sentiment: Optional[Sentiment] = None
    image_url: Optional[str] = None


class NewsCluster(BaseModel):
    cluster_id: str
    topic: str
    news_ids: List[str]
    news_count: int
    date_range: str
    latest_news: News
    sentiment_summary: Optional[SentimentSummary] = None


class NewsSearchResult(BaseModel):
    news: List[News]
    clusters: List[NewsCluster]
    total: int


class TimelineEntry(BaseModel):
    date: str
    news: List[News]


class ClusterTimeline(BaseModel):
    cluster_id: str
    topic: str
    timeline: List[TimelineEntry]
    summary: str


class TrendingTopic(BaseModel):
    topic: str
    news_count: int
    trend: str


class TrendingResponse(BaseModel):
    trending: List[TrendingTopic]
