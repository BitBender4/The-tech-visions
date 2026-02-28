from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.base import Base
import uuid


class Analytics(Base):
    __tablename__ = "analytics"
    
    # Primary Key
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    
    # Foreign Keys
    business_id = Column(String(36), ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False, index=True)
    post_id = Column(String(36), ForeignKey("posts.id", ondelete="CASCADE"), nullable=True, unique=True, index=True)
    
    # Engagement Metrics
    impressions = Column(Integer, default=0, nullable=False)
    reach = Column(Integer, default=0, nullable=False)
    likes = Column(Integer, default=0, nullable=False)
    comments = Column(Integer, default=0, nullable=False)
    shares = Column(Integer, default=0, nullable=False)
    saves = Column(Integer, default=0, nullable=False)
    clicks = Column(Integer, default=0, nullable=False)
    
    # Calculated Metrics
    engagement_rate = Column(Float, default=0.0, nullable=False)  # (likes+comments+shares)/impressions
    
    # Timestamps
    recorded_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False, index=True)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    
    # Relationships
    business = relationship("Business", back_populates="analytics")
    post = relationship("Post", back_populates="analytics")
    
    def calculate_engagement_rate(self):
        """Calculate engagement rate"""
        if self.impressions > 0:
            total_engagement = self.likes + self.comments + self.shares
            self.engagement_rate = (total_engagement / self.impressions) * 100
        else:
            self.engagement_rate = 0.0
    
    def __repr__(self):
        return f"<Analytics {self.id} - Post: {self.post_id}>"
