from fastapi import APIRouter, HTTPException, Depends
from app.models.article import (
    ArticleGenerateRequest, ArticleGenerateResponse, ArticleDetailResponse,
)
from app.models.responses import ApiResponse
from app.services.article_service import ArticleService
from app.dependencies import get_article_service

router = APIRouter(prefix="/api/article", tags=["article"])


@router.post("/generate", response_model=ApiResponse[ArticleGenerateResponse])
async def generate_article(
    request: ArticleGenerateRequest,
    article_service: ArticleService = Depends(get_article_service),
):
    result = await article_service.generate_article(
        query=request.query,
        cluster_id=request.cluster_id,
        user_id=request.user_id,
        difficulty=request.difficulty,
    )
    if not result:
        raise HTTPException(status_code=404, detail="No relevant news found")
    return ApiResponse(data=result)


@router.get("/{article_id}", response_model=ApiResponse[ArticleDetailResponse])
async def get_article(
    article_id: str,
    article_service: ArticleService = Depends(get_article_service),
):
    article = article_service.get_article(article_id)
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    return ApiResponse(data=ArticleDetailResponse(article=article))
