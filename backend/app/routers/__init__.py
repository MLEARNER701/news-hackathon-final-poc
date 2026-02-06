from .news import router as news_router
from .article import router as article_router
from .action import router as action_router
from .investment import router as investment_router
from .user import router as user_router

__all__ = [
    "news_router",
    "article_router",
    "action_router",
    "investment_router",
    "user_router"
]
