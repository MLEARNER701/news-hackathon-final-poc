from pydantic import BaseModel
from typing import List, Optional
from enum import Enum


class SignalType(str, Enum):
    POSITIVE = "positive"
    NEGATIVE = "negative"
    NEUTRAL = "neutral"


class IndustrySummary(BaseModel):
    industry: str
    industry_kr: str
    signal: SignalType
    signal_reason: str
    news_count: int
    trend: str
    headline: str


class ETFInfo(BaseModel):
    name: str
    ticker: str
    signal: SignalType
    return_1m: Optional[str] = None
    return_3m: Optional[str] = None
    description: Optional[str] = None
    top_holdings: List[str] = []
    info_url: Optional[str] = None


class SentimentStats(BaseModel):
    positive: int = 0
    negative: int = 0
    neutral: int = 0


class NewsTimelineEntry(BaseModel):
    date: str
    news: List[dict]


class IndustryDetail(BaseModel):
    industry: str
    industry_kr: str
    signal: SignalType
    ai_summary: str
    key_points: List[str]
    news_timeline: List[NewsTimelineEntry]
    related_etfs: List[ETFInfo]
    sentiment_stats: SentimentStats


class IndustryOverviewResponse(BaseModel):
    industries: List[IndustrySummary]
    updated_at: str


class ETFListResponse(BaseModel):
    etfs: List[ETFInfo]
