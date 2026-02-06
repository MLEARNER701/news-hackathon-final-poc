from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    # Gemini API
    GEMINI_API_KEY: Optional[str] = None
    AI_MODEL_NAME: str = "gemini-2.0-flash"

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
