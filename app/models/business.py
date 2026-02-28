from sqlalchemy import Column, String, Text, DateTime, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.base import Base
import uuid
import enum


class BusinessCategory(str, enum.Enum):
    ECOMMERCE = "ecommerce"
    SAAS = "saas"
    AGENCY = "agency"
    RESTAURANT = "restaurant"
    RETAIL = "retail"
    HEALTHCARE = "healthcare"
    EDUCATION = "education"
    OTHER = "other"


class Business(Base):
    __tablename__ = "businesses"
    
    # Primary Key
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    
    # Foreign Key
    owner_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    
    # Business Info
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    category = Column(SQLEnum(BusinessCategory), nullable=False, default=BusinessCategory.OTHER)
    website = Column(String(500), nullable=True)
    
    # Brand Voice (for AI generation)
    brand_voice = Column(Text, nullable=True)  # JSON or text describing tone, style
    target_audience = Column(Text, nullable=True)
    
    # Social Media Handles (JSON stored as text)
    social_handles = Column(Text, nullable=True)  # {"instagram": "@handle", "twitter": "@handle"}
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    
    # Relationships
    owner = relationship("User", back_populates="businesses")
    posts = relationship("Post", back_populates="business", cascade="all, delete-orphan")
    analytics = relationship("Analytics", back_populates="business", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<Business {self.name}>"
