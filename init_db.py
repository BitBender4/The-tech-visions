"""
Run this script once to create all database tables.
Usage: python init_db.py
"""
import asyncio
from app.db.base import engine, Base

# Import all models so SQLAlchemy registers them
from app.models import user, business, post  # noqa: F401


async def init():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print("✅ Database tables created successfully.")


if __name__ == "__main__":
    asyncio.run(init())
