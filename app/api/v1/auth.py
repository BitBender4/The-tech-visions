from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.base import get_db
from app.schemas.user import UserCreate, UserLogin, UserResponse, TokenResponse, TokenRefresh
from app.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(
    user_data: UserCreate,
    db: AsyncSession = Depends(get_db)
):
    """
    Register a new user
    
    - Creates user account
    - Returns access and refresh tokens
    """
    user = await AuthService.register_user(db, user_data)
    tokens = AuthService.generate_tokens(user)
    
    return {
        **tokens,
        "user": user
    }


@router.post("/login", response_model=TokenResponse)
async def login(
    credentials: UserLogin,
    db: AsyncSession = Depends(get_db)
):
    """
    Login with email and password
    
    - Authenticates user
    - Returns access and refresh tokens
    """
    user = await AuthService.authenticate_user(db, credentials)
    tokens = AuthService.generate_tokens(user)
    
    return {
        **tokens,
        "user": user
    }


@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(
    token_data: TokenRefresh,
    db: AsyncSession = Depends(get_db)
):
    """
    Refresh access token using refresh token
    
    - Validates refresh token
    - Returns new access and refresh tokens
    """
    tokens = await AuthService.refresh_access_token(db, token_data.refresh_token)
    
    # Get user for response
    user = await AuthService.get_current_user(db, tokens["access_token"])
    
    return {
        **tokens,
        "user": user
    }
