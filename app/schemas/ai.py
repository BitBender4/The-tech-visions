from pydantic import BaseModel, Field
from typing import Optional, List
from app.models.post import Platform

class ImageGenerateRequest(BaseModel):
    business_id: str
    prompt: str = Field(..., min_length=1, max_length=1000)
    platform: Optional[Platform] = None
    style: Optional[str] = Field("professional", description="Art style: photorealistic, 3d-render, digital-art, etc.")
    aspect_ratio: Optional[str] = "1:1"

class ImageAnalysisRequest(BaseModel):
    business_id: str
    image_url: str
    prompt: Optional[str] = "Analyze this image and suggest 3 social media post ideas based on it."

class ImageAnalysisResponse(BaseModel):
    analysis: str
    suggestions: List[str]
    detected_objects: List[str]

class ImageGenerateResponse(BaseModel):
    image_url: str
    revised_prompt: Optional[str] = None

class KnowledgeSynthesizeRequest(BaseModel):
    business_id: str
    user_question: str = Field(..., min_length=1)
    retrieved_documents: str = Field(..., description="The context data fetched from the vector store or upload")

class KnowledgeSynthesizeResponse(BaseModel):
    answer: str
    status: str
