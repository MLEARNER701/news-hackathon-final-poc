from app.services.news_service import NewsService
from app.services.article_service import ArticleService
from app.services.action_service import ActionService
from app.services.investment_service import InvestmentService
from app.services.user_service import UserService
from app.services.ai_service import GeminiService


def get_ai_service() -> GeminiService:
    return GeminiService()


def get_news_service() -> NewsService:
    return NewsService()


def get_article_service() -> ArticleService:
    return ArticleService(ai_service=get_ai_service())


def get_action_service() -> ActionService:
    return ActionService()


def get_investment_service() -> InvestmentService:
    return InvestmentService()


def get_user_service() -> UserService:
    return UserService()
