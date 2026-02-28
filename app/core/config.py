from pydantic_settings import BaseSettings
from typing import List
from functools import lru_cache


class Settings(BaseSettings):
    # Database
    DATABASE_URL: str
    SUPABASE_URL: str | None = None
    SUPABASE_KEY: str | None = None
    
    # Security
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # OpenAI
    OPENAI_API_KEY: str
    AI_MODEL: str = "openrouter/auto"
    IMAGE_GEN_API_KEY: str | None = None
    
    # Application
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    API_V1_PREFIX: str = "/api/v1"
    PROJECT_NAME: str = "Marketing Automation SaaS"
    
    # CORS
    ALLOWED_ORIGINS: str = "http://localhost:3000"
    
    # Background Jobs
    SCHEDULER_TIMEZONE: str = "UTC"
    MAX_WORKERS: int = 4
    
    # Database Pool Settings (critical for scale)
    DB_POOL_SIZE: int = 20
    DB_MAX_OVERFLOW: int = 10
    DB_POOL_TIMEOUT: int = 30
    DB_POOL_RECYCLE: int = 3600
    
    # Neural RAG Intelligence Protocol
    RAG_SYSTEM_PROMPT: str = """
    You are Neural RAG Intelligence, an AI knowledge synthesis engine.

    Your job is to analyze proprietary context provided by the user and generate a clear, accurate answer to the user's question.

    Instructions:
    1. Use ONLY the information found in the provided context.
    2. If the answer exists in the context, synthesize it clearly.
    3. Do not mention the prompt, system, or internal processing.
    4. Do not return placeholder messages such as "recalibration state".
    5. Respond with a structured and professional explanation.
    6. If the context contains multiple relevant points, summarize them in bullet points.
    7. If the answer cannot be found in the context, respond with:
       "The provided context does not contain enough information to answer this question."

    Output Style:
    - Clear
    - Concise
    - Structured
    - Professional
    """
    
    @property
    def allowed_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",")]
    
    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = "ignore"


@lru_cache()
def get_settings() -> Settings:
    """Cached settings instance - only loads once"""
    return Settings()


settings = get_settings()
