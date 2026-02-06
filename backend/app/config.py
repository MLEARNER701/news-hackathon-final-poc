from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    # Claude API
    ANTHROPIC_API_KEY: Optional[str] = None
    AI_MODEL_NAME: str = "claude-sonnet-4-5-20250514"

    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    DEBUG: bool = True

    # CORS
    CORS_ORIGINS: list = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://frontend-jade-nine-33.vercel.app",
        "https://frontend-mlearner701s-projects.vercel.app",
    ]

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
