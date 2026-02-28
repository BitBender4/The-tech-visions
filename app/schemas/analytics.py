from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime
from typing import Optional


class AnalyticsBase(BaseModel):
    impressions: int = Field(default=0, ge=0)
    reach: int = Field(default=0, ge=0)
    likes: int = Field(default=0, ge=0)
    comments: int = Field(default=0, ge=0)
    shares: int = Field(default=0, ge=0)
    saves: int = Field(default=0, ge=0)
    clicks: int = Field(default=0, ge=0)


class AnalyticsCreate(AnalyticsBase):
    business_id: str
    post_id: Optional[str] = None


class AnalyticsUpdate(BaseModel):
    impressions: Optional[int] = Field(None, ge=0)
    reach: Optional[int] = Field(None, ge=0)
    likes: Optional[int] = Field(None, ge=0)
    comments: Optional[int] = Field(None, ge=0)
    shares: Optional[int] = Field(None, ge=0)
    saves: Optional[int] = Field(None, ge=0)
    clicks: Optional[int] = Field(None, ge=0)


class AnalyticsResponse(AnalyticsBase):
    id: str
    business_id: str
    post_id: Optional[str] = None
    engagement_rate: float
    recorded_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)
