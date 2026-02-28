from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Dict, Any
from app.db.base import get_db
from app.api.dependencies import get_current_active_user
from app.services.ai_service import AIService
from app.services.business_service import BusinessService
from pydantic import BaseModel

router = APIRouter(prefix="/analytics", tags=["Analytics"])

class AuditRequest(BaseModel):
    business_id: str

@router.post("/audit")
async def run_brand_audit(
    request: AuditRequest,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_active_user)
) -> Dict[str, Any]:
    """
    Run a neural strategic audit using business profile and live website data.
    """
    # Verify business ownership and get details
    business = await BusinessService.get_business_by_id(db, request.business_id, current_user)
    
    ai_service = AIService()
    
    # The AI Service will handle scraping if a website exists
    analysis = await ai_service.audit_brand_presence(
        business_name=business.name,
        description=business.description or "",
        category=business.category,
        website_url=business.website
    )
    
    return analysis
