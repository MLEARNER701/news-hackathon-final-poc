from fastapi import APIRouter, Query, HTTPException, Depends
from typing import List, Optional
from app.models.news import NewsSearchResult, ClusterTimeline, TrendingResponse
from app.models.responses import ApiResponse
from app.services.news_service import NewsService
from app.dependencies import get_news_service

router = APIRouter(prefix="/api/news", tags=["news"])


@router.get("/search", response_model=ApiResponse[NewsSearchResult])
async def search_news(
    q: str = Query(..., description="검색 쿼리"),
    days_back: int = Query(default=30, le=365),
    category: Optional[str] = Query(default=None),
    industry: Optional[str] = Query(default=None),
    limit: int = Query(default=20, le=100),
    news_service: NewsService = Depends(get_news_service),
):
    result = news_service.search_news(
        query=q,
        days_back=days_back,
        category=category,
        industry=industry,
        limit=limit,
    )
    return ApiResponse(data=result)


@router.get("/live", response_model=ApiResponse[NewsSearchResult])
async def get_live_news(
    category: Optional[str] = Query(default=None, description="RSS 카테고리 필터"),
    limit: int = Query(default=20, le=100),
    news_service: NewsService = Depends(get_news_service),
):
    """Fetch latest live news from MK RSS feeds."""
    categories = [category] if category else None
    live_articles = await news_service.fetch_live_news(categories=categories)
    limited = live_articles[:limit]

    from app.models.news import News, NewsCluster
    from app.services.news_search_utils import group_by_chain_id, extract_date_range

    news_objects = []
    for article in limited:
        filtered = {
            k: v for k, v in article.items()
            if k in News.model_fields
        }
        news_objects.append(News(**filtered))

    chain_groups = group_by_chain_id(limited)
    clusters: list = []
    for chain_id, news_group in chain_groups.items():
        if len(news_group) > 0:
            latest = max(news_group, key=lambda x: x["published_at"])
            date_range = extract_date_range(news_group)
            filtered_latest = {
                k: v for k, v in latest.items()
                if k in News.model_fields
            }
            clusters.append(
                NewsCluster(
                    cluster_id=f"cluster_{chain_id}",
                    topic=latest["title"][:50],
                    news_ids=[n["id"] for n in news_group],
                    news_count=len(news_group),
                    date_range=date_range,
                    latest_news=News(**filtered_latest),
                )
            )

    return ApiResponse(data={
        "news": news_objects,
        "clusters": clusters,
        "total": len(news_objects),
    })


@router.get("/categories")
async def get_categories():
    """List available RSS feed categories."""
    from app.services.rss_parser import get_available_categories
    return ApiResponse(data=get_available_categories())


@router.get("/cluster/{cluster_id}", response_model=ApiResponse[ClusterTimeline])
async def get_cluster_timeline(
    cluster_id: str,
    news_service: NewsService = Depends(get_news_service),
):
    result = news_service.get_cluster_timeline(cluster_id)
    if not result:
        raise HTTPException(status_code=404, detail="Cluster not found")
    return ApiResponse(data=result)


@router.get("/trending", response_model=ApiResponse[TrendingResponse])
async def get_trending_topics(
    limit: int = Query(default=10, le=20),
    news_service: NewsService = Depends(get_news_service),
):
    trending = news_service.get_trending(limit=limit)
    return ApiResponse(data=TrendingResponse(trending=trending))
