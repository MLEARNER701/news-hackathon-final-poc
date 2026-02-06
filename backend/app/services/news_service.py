import logging
from typing import List, Optional, Dict

from app.models.news import News, NewsCluster, NewsSearchResult
from app.data.sample_news import SAMPLE_NEWS, SAMPLE_CLUSTERS
from app.services.news_search_utils import (
    filter_news_by_query,
    sorted_by_date,
    group_by_chain_id,
    extract_date_range,
)
from app.services.rss_parser import (
    fetch_all_feeds,
    fetch_feed,
    fetch_feeds_by_categories,
    get_available_categories,
)

logger = logging.getLogger(__name__)


class NewsService:
    def __init__(self) -> None:
        self.news_data = SAMPLE_NEWS
        self.clusters_data = SAMPLE_CLUSTERS

    async def fetch_live_news(
        self, categories: Optional[List[str]] = None
    ) -> List[Dict]:
        """Fetch live news from RSS feeds with fallback to sample data."""
        try:
            if categories:
                articles = await fetch_feeds_by_categories(categories)
            else:
                articles = await fetch_all_feeds()

            if articles:
                return articles
        except Exception as exc:
            logger.error("RSS fetch failed, falling back to sample data: %s", exc)

        return list(SAMPLE_NEWS)

    async def refresh_news_data(self) -> None:
        """Refresh internal news data from live RSS feeds."""
        live_news = await self.fetch_live_news()
        self.news_data = live_news

    def search_news(
        self,
        query: str,
        days_back: int = 30,
        category: Optional[str] = None,
        industry: Optional[str] = None,
        limit: int = 20,
    ) -> Dict:
        """Search news with filters."""
        matched = filter_news_by_query(
            self.news_data, query, category=category, industry=industry
        )
        limited = matched[:limit]
        clusters = self._build_clusters(limited)

        return {
            "news": [News(**n) for n in limited],
            "clusters": clusters,
            "total": len(limited),
        }

    async def search_news_live(
        self,
        query: str,
        days_back: int = 30,
        category: Optional[str] = None,
        industry: Optional[str] = None,
        limit: int = 20,
    ) -> Dict:
        """Search news after refreshing from live RSS feeds."""
        await self.refresh_news_data()
        return self.search_news(
            query=query,
            days_back=days_back,
            category=category,
            industry=industry,
            limit=limit,
        )

    def get_cluster_timeline(self, cluster_id: str) -> Optional[Dict]:
        """Get news timeline for a cluster."""
        cluster = next(
            (c for c in self.clusters_data if c["cluster_id"] == cluster_id),
            None,
        )
        if not cluster:
            return None

        cluster_news = [
            n for n in self.news_data if n["id"] in cluster["news_ids"]
        ]
        sorted_news = sorted_by_date(cluster_news)

        timeline: Dict[str, List[News]] = {}
        for news in sorted_news:
            date = news["published_at"][:10]
            existing = timeline.get(date, [])
            timeline[date] = [*existing, News(**news)]

        return {
            "cluster_id": cluster_id,
            "topic": cluster["topic"],
            "timeline": [
                {"date": date, "news": news_list}
                for date, news_list in sorted(timeline.items())
            ],
            "summary": f"{cluster['topic']}에 대한 {len(sorted_news)}건의 뉴스 타임라인",
        }

    def get_trending(self, limit: int = 10) -> List[Dict]:
        """Get trending topics."""
        topic_counts: Dict[str, Dict] = {}
        for news in self.news_data:
            chain_id = news.get("topic_chain_id")
            if chain_id:
                if chain_id not in topic_counts:
                    topic_counts[chain_id] = {
                        "topic": news["title"][:30],
                        "news_count": 0,
                        "latest_news": news,
                    }
                topic_counts[chain_id] = {
                    **topic_counts[chain_id],
                    "news_count": topic_counts[chain_id]["news_count"] + 1,
                }

        trending = sorted(
            topic_counts.values(),
            key=lambda x: x["news_count"],
            reverse=True,
        )[:limit]

        return [
            {
                "topic": t["topic"],
                "news_count": t["news_count"],
                "trend": "up" if t["news_count"] > 1 else "stable",
            }
            for t in trending
        ]

    def get_news_by_ids(self, news_ids: List[str]) -> List[News]:
        """Get news by IDs."""
        return [
            News(**n) for n in self.news_data if n["id"] in news_ids
        ]

    def _build_clusters(self, news_list: List[Dict]) -> List[NewsCluster]:
        """Build clusters from news list."""
        chain_groups = group_by_chain_id(news_list)
        clusters: List[NewsCluster] = []

        for chain_id, news_group in chain_groups.items():
            if len(news_group) > 0:
                latest = max(news_group, key=lambda x: x["published_at"])
                date_range = extract_date_range(news_group)

                clusters = [
                    *clusters,
                    NewsCluster(
                        cluster_id=f"cluster_{chain_id}",
                        topic=latest["title"][:50],
                        news_ids=[n["id"] for n in news_group],
                        news_count=len(news_group),
                        date_range=date_range,
                        latest_news=News(**latest),
                    ),
                ]

        return clusters
