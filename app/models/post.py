from sqlalchemy import Column, String, Text, DateTime, ForeignKey, Enum as SQLEnum, Integer
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.base import Base
import uuid
import enum


class PostStatus(str, enum.Enum):
    DRAFT = "draft"
    SCHEDULED = "scheduled"
    PUBLISHED = "published"
    FAILED = "failed"
    CANCELLED = "cancelled"


class Platform(str, enum.Enum):
    INSTAGRAM = "instagram"
    FACEBOOK = "facebook"
    TWITTER = "twitter"
    LINKEDIN = "linkedin"
    TIKTOK = "tiktok"


class Post(Base):
    __tablename__ = "posts"
    
    # Primary Key
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    
    # Foreign Key
    business_id = Column(String(36), ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False, index=True)
    
    # Content
    caption = Column(Text, nullable=False)
    hashtags = Column(Text, nullable=True)  # Comma-separated or JSON
    media_urls = Column(Text, nullable=True)  # JSON array of media URLs
    
    # Platform & Scheduling
    platform = Column(SQLEnum(Platform), nullable=False, index=True)
    status = Column(SQLEnum(PostStatus), nullable=False, default=PostStatus.DRAFT, index=True)
    scheduled_at = Column(DateTime(timezone=True), nullable=True, index=True)  # Critical index for scheduler
    published_at = Column(DateTime(timezone=True), nullable=True)
    
    # AI Generation Metadata
    ai_generated = Column(String(50), nullable=True)  # "openai-gpt4", "claude", etc.
    generation_prompt = Column(Text, nullable=True)  # Store prompt for audit
    
    # Error Handling
    error_message = Column(Text, nullable=True)
    retry_count = Column(Integer, default=0, nullable=False)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    
    # Relationships
    business = relationship("Business", back_populates="posts")
    analytics = relationship("Analytics", back_populates="post", uselist=False, cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<Post {self.id} - {self.platform.value} - {self.status.value}>"
