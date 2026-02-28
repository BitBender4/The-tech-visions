from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from app.db.base import get_db
from app.models.user import User
from app.schemas.business import BusinessCreate, BusinessUpdate, BusinessResponse
from app.services.business_service import BusinessService
from app.api.dependencies import get_current_active_user

router = APIRouter(prefix="/businesses", tags=["Businesses"])


@router.post("/", response_model=BusinessResponse, status_code=status.HTTP_201_CREATED)
async def create_business(
    business_data: BusinessCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Create a new business
    
    - Requires authentication
    - Business is owned by current user
    """
    business = await BusinessService.create_business(db, business_data, current_user)
    return business


@router.get("/", response_model=List[BusinessResponse])
async def list_businesses(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    List all businesses owned by current user
    
    - Paginated results
    - Ordered by creation date (newest first)
    """
    businesses = await BusinessService.get_user_businesses(db, current_user, skip, limit)
    return businesses


@router.get("/{business_id}", response_model=BusinessResponse)
async def get_business(
    business_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Get business by ID
    
    - Only owner can access
    """
    business = await BusinessService.get_business_by_id(db, business_id, current_user)
    return business


@router.patch("/{business_id}", response_model=BusinessResponse)
async def update_business(
    business_id: str,
    business_data: BusinessUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Update business
    
    - Only owner can update
    - Partial updates supported
    """
    business = await BusinessService.update_business(db, business_id, business_data, current_user)
    return business


@router.delete("/{business_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_business(
    business_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Delete business
    
    - Only owner can delete
    - Cascades to posts and analytics
    """
    await BusinessService.delete_business(db, business_id, current_user)
    return None
