from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime
from typing import Optional
from app.models.post import PostStatus, Platform


class PostBase(BaseModel):
    caption: str = Field(..., min_length=1, max_length=5000)
    hashtags: Optional[str] = None
    media_urls: Optional[str] = None
    platform: Platform


class PostCreate(PostBase):
    business_id: str
    scheduled_at: Optional[datetime] = None


class PostUpdate(BaseModel):
    caption: Optional[str] = Field(None, min_length=1, max_length=5000)
    hashtags: Optional[str] = None
    media_urls: Optional[str] = None
    platform: Optional[Platform] = None
    status: Optional[PostStatus] = None
    scheduled_at: Optional[datetime] = None


class PostSchedule(BaseModel):
    scheduled_at: datetime


class PostResponse(PostBase):
    id: str
    business_id: str
    status: PostStatus
    scheduled_at: Optional[datetime] = None
    published_at: Optional[datetime] = None
    ai_generated: Optional[str] = None
    error_message: Optional[str] = None
    retry_count: int
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class AIGenerateRequest(BaseModel):
    business_id: str
    platform: Platform
    topic: str = Field(..., min_length=1, max_length=500, description="Topic or theme for the post")
    tone: Optional[str] = Field("professional", description="Tone: casual, professional, funny, inspirational")
    include_hashtags: bool = True
    include_emoji: bool = True
