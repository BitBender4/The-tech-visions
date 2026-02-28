from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status
from typing import List, Optional
from app.models.business import Business
from app.models.user import User
from app.schemas.business import BusinessCreate, BusinessUpdate


class BusinessService:
    """Business management service"""
    
    @staticmethod
    async def create_business(
        db: AsyncSession,
        business_data: BusinessCreate,
        owner: User
    ) -> Business:
        """Create a new business"""
        new_business = Business(
            **business_data.model_dump(),
            owner_id=owner.id
        )
        
        db.add(new_business)
        await db.flush()
        await db.refresh(new_business)
        
        return new_business
    
    @staticmethod
    async def get_business_by_id(
        db: AsyncSession,
        business_id: str,
        user: User
    ) -> Business:
        """Get business by ID with ownership check"""
        result = await db.execute(
            select(Business).where(
                Business.id == business_id,
                Business.owner_id == user.id
            )
        )
        business = result.scalar_one_or_none()
        
        if not business:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Business not found"
            )
        
        return business
    
    @staticmethod
    async def get_user_businesses(
        db: AsyncSession,
        user: User,
        skip: int = 0,
        limit: int = 100
    ) -> List[Business]:
        """Get all businesses owned by user"""
        result = await db.execute(
            select(Business)
            .where(Business.owner_id == user.id)
            .offset(skip)
            .limit(limit)
            .order_by(Business.created_at.desc())
        )
        businesses = result.scalars().all()
        return list(businesses)
    
    @staticmethod
    async def update_business(
        db: AsyncSession,
        business_id: str,
        business_data: BusinessUpdate,
        user: User
    ) -> Business:
        """Update business"""
        business = await BusinessService.get_business_by_id(db, business_id, user)
        
        # Update only provided fields
        update_data = business_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(business, field, value)
        
        await db.flush()
        await db.refresh(business)
        
        return business
    
    @staticmethod
    async def delete_business(
        db: AsyncSession,
        business_id: str,
        user: User
    ) -> None:
        """Delete business (cascade deletes posts and analytics)"""
        business = await BusinessService.get_business_by_id(db, business_id, user)
        await db.delete(business)
        await db.flush()
