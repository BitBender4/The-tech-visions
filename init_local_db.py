import asyncio
from app.db.base import engine, Base
# Import all models to register them with Base
import app.models.user
import app.models.business
import app.models.post
import app.models.analytics

async def init_db():
    print("Creating tables in local SQLite...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print("Done!")

if __name__ == "__main__":
    asyncio.run(init_db())
