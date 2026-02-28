#!/usr/bin/env python3
"""
Database seeding script for development
Creates sample users, businesses, and posts

Run: python scripts/seed_database.py
"""
import asyncio
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime, timedelta
from app.db.base import AsyncSessionLocal
from app.models.user import User
from app.models.business import Business, BusinessCategory
from app.models.post import Post, PostStatus, Platform
from app.core.security import get_password_hash


async def seed_database():
    """Seed database with sample data"""
    async with AsyncSessionLocal() as db:
        try:
            print("🌱 Seeding database...")
            
            # Create sample users
            users = []
            for i in range(3):
                user = User(
                    email=f"user{i+1}@example.com",
                    hashed_password=get_password_hash("password123"),
                    full_name=f"Test User {i+1}",
                    is_active=True,
                    is_verified=True
                )
                db.add(user)
                users.append(user)
            
            await db.flush()
            print(f"✓ Created {len(users)} users")
            
            # Create sample businesses
            businesses_data = [
                {
                    "name": "Artisan Coffee Co",
                    "category": BusinessCategory.RESTAURANT,
                    "description": "Premium coffee and pastries",
                    "brand_voice": "Warm, welcoming, community-focused",
                    "target_audience": "Coffee enthusiasts aged 25-45"
                },
                {
                    "name": "TechFlow SaaS",
                    "category": BusinessCategory.SAAS,
                    "description": "Project management software",
                    "brand_voice": "Professional, innovative, helpful",
                    "target_audience": "Tech teams and startups"
                },
                {
                    "name": "FitLife Gym",
                    "category": BusinessCategory.HEALTHCARE,
                    "description": "Modern fitness center",
                    "brand_voice": "Motivational, energetic, supportive",
                    "target_audience": "Fitness enthusiasts aged 20-50"
                }
            ]
            
            businesses = []
            for i, biz_data in enumerate(businesses_data):
                business = Business(
                    **biz_data,
                    owner_id=users[i].id
                )
                db.add(business)
                businesses.append(business)
            
            await db.flush()
            print(f"✓ Created {len(businesses)} businesses")
            
            # Create sample posts
            posts_data = [
                # Coffee shop posts
                {
                    "business": businesses[0],
                    "caption": "Start your morning right with our signature espresso ☕✨",
                    "hashtags": "#coffee #espresso #morningvibes #coffeelover",
                    "platform": Platform.INSTAGRAM,
                    "status": PostStatus.PUBLISHED,
                    "published_at": datetime.utcnow() - timedelta(days=2)
                },
                {
                    "business": businesses[0],
                    "caption": "New seasonal menu dropping next week! 🎃",
                    "hashtags": "#seasonal #newmenu #comingsoon",
                    "platform": Platform.FACEBOOK,
                    "status": PostStatus.SCHEDULED,
                    "scheduled_at": datetime.utcnow() + timedelta(days=3)
                },
                # SaaS posts
                {
                    "business": businesses[1],
                    "caption": "Boost your team's productivity with our new collaboration features. Learn more: link.com",
                    "hashtags": "#productivity #saas #teamwork",
                    "platform": Platform.LINKEDIN,
                    "status": PostStatus.PUBLISHED,
                    "published_at": datetime.utcnow() - timedelta(days=1)
                },
                {
                    "business": businesses[1],
                    "caption": "🚀 Product update: Real-time notifications now live!",
                    "hashtags": "#productupdate #tech #innovation",
                    "platform": Platform.TWITTER,
                    "status": PostStatus.DRAFT
                },
                # Gym posts
                {
                    "business": businesses[2],
                    "caption": "Monday motivation: Your only limit is you! 💪🔥",
                    "hashtags": "#motivation #fitness #mondaymotivation #gym",
                    "platform": Platform.INSTAGRAM,
                    "status": PostStatus.SCHEDULED,
                    "scheduled_at": datetime.utcnow() + timedelta(days=1)
                },
                {
                    "business": businesses[2],
                    "caption": "New yoga classes starting this weekend! 🧘‍♀️",
                    "hashtags": "#yoga #wellness #fitness",
                    "platform": Platform.FACEBOOK,
                    "status": PostStatus.DRAFT
                }
            ]
            
            for post_data in posts_data:
                business = post_data.pop("business")
                post = Post(
                    **post_data,
                    business_id=business.id,
                    ai_generated="manual"
                )
                db.add(post)
            
            await db.commit()
            print(f"✓ Created {len(posts_data)} posts")
            
            print("\n✅ Database seeded successfully!")
            print("\nSample credentials:")
            print("  Email: user1@example.com")
            print("  Email: user2@example.com")
            print("  Email: user3@example.com")
            print("  Password: password123")
            
        except Exception as e:
            print(f"❌ Error seeding database: {str(e)}")
            await db.rollback()
            raise


if __name__ == "__main__":
    asyncio.run(seed_database())
