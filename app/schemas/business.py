from pydantic import BaseModel, Field, ConfigDict, HttpUrl
from datetime import datetime
from typing import Optional
from app.models.business import BusinessCategory


class BusinessBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    category: BusinessCategory
    website: Optional[str] = None
    brand_voice: Optional[str] = Field(None, description="Brand tone and style for AI generation")
    target_audience: Optional[str] = Field(None, description="Target audience description")
    social_handles: Optional[str] = Field(None, description="JSON string of social media handles")


class BusinessCreate(BusinessBase):
    pass


class BusinessUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    category: Optional[BusinessCategory] = None
    website: Optional[str] = None
    brand_voice: Optional[str] = None
    target_audience: Optional[str] = None
    social_handles: Optional[str] = None


class BusinessResponse(BusinessBase):
    id: str
    owner_id: str
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)
