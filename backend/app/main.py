from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routers import (
    news_router,
    article_router,
    action_router,
    investment_router,
    user_router
)

app = FastAPI(
    title="News to Action API",
    description="뉴스 기반 맞춤 정책/투자 인사이트 서비스 API",
    version="0.1.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(news_router)
app.include_router(article_router)
app.include_router(action_router)
app.include_router(investment_router)
app.include_router(user_router)


@app.get("/")
async def root():
    return {
        "message": "News to Action API",
        "version": "0.1.0",
        "docs": "/docs"
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG
    )
