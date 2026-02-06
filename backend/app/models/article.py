from pydantic import BaseModel
from typing import List, Optional
from enum import Enum


class DifficultyOption(str, Enum):
    EASY = "easy"
    STANDARD = "standard"
    DETAILED = "detailed"


class ArticleSection(BaseModel):
    title: str
    content: str
    source_news_ids: List[str]
    timestamp_range: Optional[str] = None


class AiProcessInfo(BaseModel):
    searched_news: int
    used_news: int
    model: str


class Article(BaseModel):
    id: str
    title: str
    summary: str
    sections: List[ArticleSection]
    ai_process: Optional[AiProcessInfo] = None
    personalized_insights: Optional[str] = None
    difficulty: DifficultyOption = DifficultyOption.STANDARD
    topic: str
    cluster_id: Optional[str] = None
    source_news_ids: List[str]
    news_date_range: str
    generated_at: str
    key_changes: Optional[List[str]] = None
    action_items: Optional[List[str]] = None


class ArticleGenerateRequest(BaseModel):
    cluster_id: Optional[str] = None
    query: Optional[str] = None
    user_id: Optional[str] = None
    difficulty: DifficultyOption = DifficultyOption.STANDARD


class ArticleGenerateResponse(BaseModel):
    article: Article
    sources: List[dict]


class ArticleDetailResponse(BaseModel):
    article: Article
