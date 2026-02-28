from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import logging
import time
import traceback
from typing import Callable, Awaitable

from app.core.config import settings
from app.api.v1 import auth, businesses, posts, analytics
from app.scheduler.post_scheduler import post_scheduler

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting application...")
    post_scheduler.start()
    yield
    # Shutdown
    logger.info("Shutting down application...")
    post_scheduler.shutdown()

# Create FastAPI app
app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    description="AI-Powered Digital Marketing Automation SaaS",
    lifespan=lifespan
)

# DIAGNOSTIC MIDDLEWARE: Logs all requests and CORS headers
@app.middleware("http")
async def diagnostic_middleware(request: Request, call_next: Callable[[Request], Awaitable[Response]]) -> Response:
    # 1. TRAP OPTIONS (PREFLIGHT): Definitive CORS fix
    if request.method == "OPTIONS":
        preflight_resp = JSONResponse(content={"status": "preflight_ok"})
        preflight_resp.headers.update({
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
            "Access-Control-Allow-Headers": "*"
        })
        return preflight_resp

    start_time = time.time()
    
    # Process request
    try:
        response: Response = await call_next(request)
    except Exception as e:
        tb = traceback.format_exc()
        logger.error(f"FATAL ERROR during {request.method} {request.url.path}:\n{tb}")
        err_resp = JSONResponse(
            status_code=500,
            content={
                "detail": "Internal Server Error", 
                "error": str(e),
                "traceback": tb
            }
        )
        # Ensure CORS even on error
        err_resp.headers.update({
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "*",
            "Access-Control-Allow-Headers": "*"
        })
        return err_resp
        
    # 2. FORCE CORS HEADERS ON ALL RESPONSES (Pyre2-compliant update)
    response.headers.update({
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "*"
    })
        
    process_time = time.time() - start_time
    logger.info(f"Outgoing status {response.status_code} (took {process_time:.4f}s)")
    return response

# CORS middle-ware: Use '*' to bypass ALL cross-origin blockers
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix=settings.API_V1_PREFIX)
app.include_router(businesses.router, prefix=settings.API_V1_PREFIX)
app.include_router(posts.router, prefix=settings.API_V1_PREFIX)
app.include_router(analytics.router, prefix=settings.API_V1_PREFIX)


@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": "1.0.0",
        "environment": settings.ENVIRONMENT
    }


@app.get("/health")
async def health_check():
    """Detailed health check"""
    return {
        "status": "healthy",
        "database": "connected",  # TODO: Add actual DB health check
        "scheduler": "running" if post_scheduler.scheduler.running else "stopped"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG,
        reload_excludes=["marketing.db", "*.db-journal", "*.db-shm", "*.db-wal"]
    )
