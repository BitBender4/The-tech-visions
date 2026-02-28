from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from fastapi import HTTPException, status
from typing import List, Optional
from datetime import datetime
from app.models.post import Post, PostStatus
from app.models.user import User
from app.schemas.post import PostCreate, PostUpdate, AIGenerateRequest
from app.services.business_service import BusinessService
from app.services.ai_service import AIService


class PostService:
    """Post management and scheduling service"""
    
    def __init__(self):
        self.ai_service = AIService()
    
    async def create_post(
        self,
        db: AsyncSession,
        post_data: PostCreate,
        user: User
    ) -> Post:
        """Create a new post"""
        # Verify business ownership
        await BusinessService.get_business_by_id(db, post_data.business_id, user)
        
        # Determine initial status
        status = PostStatus.DRAFT
        if post_data.scheduled_at:
            if post_data.scheduled_at > datetime.utcnow():
                status = PostStatus.SCHEDULED
            else:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Scheduled time must be in the future"
                )
        
        new_post = Post(
            **post_data.model_dump(),
            status=status
        )
        
        db.add(new_post)
        await db.flush()
        await db.refresh(new_post)
        
        return new_post
    
    async def generate_ai_post(
        self,
        db: AsyncSession,
        request: AIGenerateRequest,
        user: User
    ) -> Post:
        """Generate post using AI"""
        # Verify business ownership and get business details
        business = await BusinessService.get_business_by_id(db, request.business_id, user)
        
        # Generate content using AI
        try:
            ai_result = await self.ai_service.generate_caption(
                business=business,
                platform=request.platform,
                topic=request.topic,
                tone=request.tone,
                include_hashtags=request.include_hashtags,
                include_emoji=request.include_emoji
            )
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"AI generation failed: {str(e)}"
            )
        
        # Create post with AI-generated content
        new_post = Post(
            business_id=business.id,
            caption=ai_result["caption"],
            hashtags=ai_result["hashtags"],
            platform=request.platform,
            status=PostStatus.DRAFT,
            ai_generated=ai_result.get("model", "openai"),
            generation_prompt=request.topic
        )
        
        db.add(new_post)
        await db.flush()
        await db.refresh(new_post)
        
        return new_post
    
    async def get_post_by_id(
        self,
        db: AsyncSession,
        post_id: str,
        user: User
    ) -> Post:
        """Get post by ID with ownership check"""
        result = await db.execute(
            select(Post)
            .join(Post.business)
            .where(
                Post.id == post_id,
                Post.business.has(owner_id=user.id)
            )
        )
        post = result.scalar_one_or_none()
        
        if not post:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Post not found"
            )
        
        return post
    
    async def get_business_posts(
        self,
        db: AsyncSession,
        business_id: str,
        user: User,
        status_filter: Optional[PostStatus] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[Post]:
        """Get all posts for a business"""
        # Verify business ownership
        await BusinessService.get_business_by_id(db, business_id, user)
        
        query = select(Post).where(Post.business_id == business_id)
        
        if status_filter:
            query = query.where(Post.status == status_filter)
        
        query = query.offset(skip).limit(limit).order_by(Post.created_at.desc())
        
        result = await db.execute(query)
        posts = result.scalars().all()
        return list(posts)
    
    async def update_post(
        self,
        db: AsyncSession,
        post_id: str,
        post_data: PostUpdate,
        user: User
    ) -> Post:
        """Update post"""
        post = await self.get_post_by_id(db, post_id, user)
        
        # Validate status transitions
        if post_data.status:
            self._validate_status_transition(post.status, post_data.status)
        
        # Validate scheduled_at if being updated
        if post_data.scheduled_at:
            if post_data.scheduled_at <= datetime.utcnow():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Scheduled time must be in the future"
                )
        
        # Update fields
        update_data = post_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(post, field, value)
        
        await db.flush()
        await db.refresh(post)
        
        return post
    
    async def schedule_post(
        self,
        db: AsyncSession,
        post_id: str,
        scheduled_at: datetime,
        user: User
    ) -> Post:
        """Schedule a post for publishing"""
        post = await self.get_post_by_id(db, post_id, user)
        
        if scheduled_at <= datetime.utcnow():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Scheduled time must be in the future"
            )
        
        if post.status not in [PostStatus.DRAFT, PostStatus.SCHEDULED]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Cannot schedule post with status: {post.status}"
            )
        
        post.scheduled_at = scheduled_at
        post.status = PostStatus.SCHEDULED
        
        await db.flush()
        await db.refresh(post)
        
        return post
    
    async def delete_post(
        self,
        db: AsyncSession,
        post_id: str,
        user: User
    ) -> None:
        """Delete post"""
        post = await self.get_post_by_id(db, post_id, user)
        await db.delete(post)
        await db.flush()
    
    @staticmethod
    def _validate_status_transition(current: PostStatus, new: PostStatus) -> None:
        """Validate post status transitions"""
        invalid_transitions = {
            PostStatus.PUBLISHED: [PostStatus.DRAFT, PostStatus.SCHEDULED],
            PostStatus.FAILED: [PostStatus.DRAFT],
        }
        
        if current in invalid_transitions and new in invalid_transitions[current]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Cannot transition from {current} to {new}"
            )
