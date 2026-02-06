from fastapi import APIRouter, Query, HTTPException, Depends
from typing import Optional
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
