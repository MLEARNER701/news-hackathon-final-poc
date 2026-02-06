from typing import Optional, Dict, List
from datetime import datetime

from app.models.article import Article, AiProcessInfo
from app.data.sample_news import SAMPLE_NEWS
from app.config import settings
from app.services.news_search_utils import (
    filter_news_by_query,
    find_news_by_cluster,
    sorted_by_date,
    extract_date_range,
)
from app.services.article_formatter import (
    generate_sections,
    generate_title,
    generate_summary,
    extract_key_changes,
    generate_action_items,
)

DEFAULT_LATEST_NEWS_COUNT = 5


class ArticleService:
    def __init__(self) -> None:
        self.news_data = SAMPLE_NEWS
        self.generated_articles: Dict[str, Article] = {}

    async def generate_article(
        self,
        query: Optional[str] = None,
        cluster_id: Optional[str] = None,
        user_id: Optional[str] = None,
        difficulty: str = "standard",
    ) -> Optional[Dict]:
        """Generate AI article from news cluster."""
        relevant_news = self._find_relevant_news(query, cluster_id)

        if not relevant_news:
            return None

        sorted_news = sorted_by_date(relevant_news)
        sections = generate_sections(sorted_news, difficulty)
        date_range = extract_date_range(sorted_news)

        article_id = f"article_{datetime.now().strftime('%Y%m%d%H%M%S')}"

        personalized_insights = None
        if user_id:
            personalized_insights = self._generate_personalized_insights(
                sorted_news, user_id
            )

        article = Article(
            id=article_id,
            title=generate_title(sorted_news, query),
            summary=generate_summary(sorted_news),
            sections=sections,
            ai_process=AiProcessInfo(
                searched_news=len(self.news_data),
                used_news=len(sorted_news),
                model=settings.AI_MODEL_NAME,
            ),
            personalized_insights=personalized_insights,
            difficulty=difficulty,
            topic=query or "최신 뉴스",
            cluster_id=cluster_id,
            source_news_ids=[n["id"] for n in sorted_news],
            news_date_range=date_range,
            generated_at=datetime.now().isoformat(),
            key_changes=extract_key_changes(sorted_news),
            action_items=generate_action_items(sorted_news),
        )

        self.generated_articles = {
            **self.generated_articles,
            article_id: article,
        }

        return {
            "article": article,
            "sources": sorted_news,
        }

    def get_article(self, article_id: str) -> Optional[Article]:
        """Get cached article by ID."""
        return self.generated_articles.get(article_id)

    def _find_relevant_news(
        self,
        query: Optional[str],
        cluster_id: Optional[str],
    ) -> List[Dict]:
        """Find relevant news based on query or cluster."""
        if cluster_id:
            return find_news_by_cluster(self.news_data, cluster_id)

        if query:
            return filter_news_by_query(self.news_data, query)

        return sorted_by_date(
            self.news_data, reverse=True
        )[:DEFAULT_LATEST_NEWS_COUNT]

    def _generate_personalized_insights(
        self,
        news_list: List[Dict],
        user_id: str,
    ) -> str:
        """Generate personalized insights for user."""
        return "회원님의 관심사와 관련된 내용입니다. 청년 정책의 경우 자격 조건을 확인해보세요."
