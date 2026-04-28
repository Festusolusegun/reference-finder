from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    ANTHROPIC_API_KEY: str = ""
    ALLOWED_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:5173"]
    MODEL_NAME: str = "claude-sonnet-4-20250514"
    MAX_TOKENS: int = 8000
    CROSSREF_EMAIL: str = "app@referencefinder.io"

    class Config:
        env_file = ".env"


settings = Settings()
