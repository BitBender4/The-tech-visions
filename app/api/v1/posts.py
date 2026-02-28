from fastapi import APIRouter, Depends, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from app.db.base import get_db
from app.models.user import User
from app.models.post import PostStatus
from app.schemas.post import PostCreate, PostUpdate, PostResponse, PostSchedule, AIGenerateRequest
from app.schemas.ai import (
    ImageGenerateRequest, 
    ImageAnalysisRequest, 
    ImageGenerateResponse, 
    ImageAnalysisResponse,
    KnowledgeSynthesizeRequest,
    KnowledgeSynthesizeResponse
)
from app.services.post_service import PostService
from app.services.business_service import BusinessService
from app.services.ai_service import AIService
from app.api.dependencies import get_current_active_user

router = APIRouter(prefix="/posts", tags=["Posts"])


@router.post("/", response_model=PostResponse, status_code=status.HTTP_201_CREATED)
async def create_post(
    post_data: PostCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Create a new post manually
    
    - Requires business ownership
    - Can optionally schedule immediately
    """
    post_service = PostService()
    post = await post_service.create_post(db, post_data, current_user)
    return post


@router.post("/generate", response_model=PostResponse, status_code=status.HTTP_201_CREATED)
async def generate_ai_post(
    request: AIGenerateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Generate post using AI
    
    - Uses OpenAI to create caption
    - Considers business brand voice
    - Platform-optimized content
    """
    post_service = PostService()
    post = await post_service.generate_ai_post(db, request, current_user)
    return post


@router.get("/business/{business_id}", response_model=List[PostResponse])
async def list_business_posts(
    business_id: str,
    status_filter: Optional[PostStatus] = Query(None, description="Filter by post status"),
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    List all posts for a business
    
    - Requires business ownership
    - Optional status filter
    - Paginated results
    """
    post_service = PostService()
    posts = await post_service.get_business_posts(
        db, business_id, current_user, status_filter, skip, limit
    )
    return posts


@router.get("/{post_id}", response_model=PostResponse)
async def get_post(
    post_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Get post by ID
    
    - Requires business ownership
    """
    post_service = PostService()
    post = await post_service.get_post_by_id(db, post_id, current_user)
    return post


@router.patch("/{post_id}", response_model=PostResponse)
async def update_post(
    post_id: str,
    post_data: PostUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Update post
    
    - Requires business ownership
    - Validates status transitions
    """
    post_service = PostService()
    post = await post_service.update_post(db, post_id, post_data, current_user)
    return post


@router.post("/{post_id}/schedule", response_model=PostResponse)
async def schedule_post(
    post_id: str,
    schedule_data: PostSchedule,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Schedule post for publishing
    
    - Requires business ownership
    - Scheduled time must be in future
    """
    post_service = PostService()
    post = await post_service.schedule_post(
        db, post_id, schedule_data.scheduled_at, current_user
    )
    return post


@router.delete("/{post_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_post(
    post_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Delete post
    
    - Requires business ownership
    """
    post_service = PostService()
    await post_service.delete_post(db, post_id, current_user)
    return None
@router.post("/generate-image", response_model=ImageGenerateResponse)
async def generate_image(
    request: ImageGenerateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Generate AI image using DALL-E 3
    """
    print(f"\n[NEURAL TRIGGERED] Generating for business {request.business_id}")
    business = await BusinessService.get_business_by_id(db, request.business_id, current_user)
    ai_service = AIService()
    result = await ai_service.generate_image(
        business=business,
        prompt=request.prompt,
        platform=request.platform,
        style=request.style,
        aspect_ratio=request.aspect_ratio
    )
    return result


@router.post("/analyze-image", response_model=ImageAnalysisResponse)
async def analyze_image(
    request: ImageAnalysisRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Analyze image using Vision AI
    """
    await BusinessService.get_business_by_id(db, request.business_id, current_user)
    ai_service = AIService()
    result = await ai_service.analyze_image(
        image_url=request.image_url,
        user_prompt=request.prompt
    )
    return result


@router.post("/synthesize", response_model=KnowledgeSynthesizeResponse)
async def synthesize_knowledge(
    request: KnowledgeSynthesizeRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Precision Knowledge Synthesis (RAG)
    """
    await BusinessService.get_business_by_id(db, request.business_id, current_user)
    ai_service = AIService()
    result = await ai_service.synthesize_knowledge(
        retrieved_documents=request.retrieved_documents,
        user_question=request.user_question
    )
    return result
