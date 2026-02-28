# Production Deployment Guide

## Pre-Deployment Checklist

### 1. Environment Configuration
```bash
# Generate secure secret key
openssl rand -hex 32

# Set production environment variables
ENVIRONMENT=production
DEBUG=False
DATABASE_URL=postgresql+asyncpg://user:pass@host:5432/dbname
SECRET_KEY=your-generated-secret-key
OPENAI_API_KEY=sk-your-key
ALLOWED_ORIGINS=https://yourdomain.com
```

### 2. Database Setup

#### Supabase Configuration
1. Create project on Supabase
2. Get connection string from Settings → Database
3. Enable Row Level Security (RLS) if needed
4. Configure connection pooling (recommended: PgBouncer)

#### Run Migrations
```bash
# Initialize Alembic (first time only)
alembic init alembic

# Create migration
alembic revision --autogenerate -m "Initial schema"

# Apply migrations
alembic upgrade head
```

### 3. Database Indexes (Critical for Performance)

Run these after initial migration:

```sql
-- User indexes
CREATE INDEX CONCURRENTLY idx_users_email ON users(email);
CREATE INDEX CONCURRENTLY idx_users_created_at ON users(created_at);

-- Business indexes
CREATE INDEX CONCURRENTLY idx_businesses_owner_id ON businesses(owner_id);
CREATE INDEX CONCURRENTLY idx_businesses_created_at ON businesses(created_at);

-- Post indexes (CRITICAL for scheduler performance)
CREATE INDEX CONCURRENTLY idx_posts_business_id ON posts(business_id);
CREATE INDEX CONCURRENTLY idx_posts_status ON posts(status);
CREATE INDEX CONCURRENTLY idx_posts_scheduled_at ON posts(scheduled_at) WHERE status = 'scheduled';
CREATE INDEX CONCURRENTLY idx_posts_platform ON posts(platform);
CREATE INDEX CONCURRENTLY idx_posts_created_at ON posts(created_at);

-- Composite index for scheduler queries
CREATE INDEX CONCURRENTLY idx_posts_scheduled_lookup 
ON posts(status, scheduled_at) 
WHERE status = 'scheduled';

-- Analytics indexes
CREATE INDEX CONCURRENTLY idx_analytics_business_id ON analytics(business_id);
CREATE INDEX CONCURRENTLY idx_analytics_post_id ON analytics(post_id);
CREATE INDEX CONCURRENTLY idx_analytics_recorded_at ON analytics(recorded_at);
```

## Deployment Options

### Option 1: Docker Deployment

#### Dockerfile
```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY . .

# Run migrations and start app
CMD alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

#### docker-compose.yml
```yaml
version: '3.8'

services:
  api:
    build: .
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - SECRET_KEY=${SECRET_KEY}
      - OPENAI_API_KEY=${OPENAI_API_KEY}
    depends_on:
      - postgres
    restart: unless-stopped

  postgres:
    image: postgres:15
    environment:
      - POSTGRES_USER=marketing
      - POSTGRES_PASSWORD=secure_password
      - POSTGRES_DB=marketing_saas
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped

volumes:
  postgres_data:
```

### Option 2: Railway Deployment

1. Connect GitHub repository
2. Add environment variables
3. Railway auto-detects Python and deploys
4. Add PostgreSQL plugin
5. Configure domain

### Option 3: Render Deployment

1. Create new Web Service
2. Connect repository
3. Build Command: `pip install -r requirements.txt && alembic upgrade head`
4. Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT --workers 4`
5. Add PostgreSQL database
6. Configure environment variables

### Option 4: AWS Deployment

#### Using ECS Fargate
1. Build and push Docker image to ECR
2. Create ECS cluster
3. Define task definition
4. Create service with load balancer
5. Use RDS for PostgreSQL
6. Configure Auto Scaling

#### Using EC2
```bash
# Install dependencies
sudo apt update
sudo apt install python3.11 python3-pip postgresql-client

# Clone repository
git clone your-repo
cd your-repo

# Setup virtual environment
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Run with systemd
sudo nano /etc/systemd/system/marketing-api.service
```

#### systemd service file
```ini
[Unit]
Description=Marketing Automation API
After=network.target

[Service]
Type=notify
User=ubuntu
WorkingDirectory=/home/ubuntu/marketing-saas
Environment="PATH=/home/ubuntu/marketing-saas/venv/bin"
ExecStart=/home/ubuntu/marketing-saas/venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
Restart=always

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl enable marketing-api
sudo systemctl start marketing-api
```

## Performance Optimization

### 1. Database Connection Pooling
Already configured in `app/db/base.py`:
- Pool size: 20
- Max overflow: 10
- Pool timeout: 30s
- Pool recycle: 1 hour

### 2. Caching Layer (Redis)

Add to requirements.txt:
```
redis==5.0.1
```

Update config:
```python
REDIS_URL: str = "redis://localhost:6379/0"
```

### 3. Rate Limiting

Install:
```bash
pip install slowapi
```

Add to main.py:
```python
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

@app.get("/api/v1/posts/generate")
@limiter.limit("10/minute")
async def generate_ai_post(...):
    ...
```

### 4. Background Task Queue (Celery)

For heavy workloads, replace APScheduler with Celery:

```python
# celery_app.py
from celery import Celery

celery_app = Celery(
    "marketing_tasks",
    broker="redis://localhost:6379/0",
    backend="redis://localhost:6379/1"
)

@celery_app.task
def publish_post(post_id: str):
    # Publishing logic
    pass
```

## Monitoring & Logging

### 1. Structured Logging
```python
import structlog

logger = structlog.get_logger()
logger.info("post_published", post_id=post.id, platform=post.platform)
```

### 2. Error Tracking (Sentry)
```bash
pip install sentry-sdk[fastapi]
```

```python
import sentry_sdk

sentry_sdk.init(
    dsn="your-sentry-dsn",
    environment=settings.ENVIRONMENT,
    traces_sample_rate=0.1,
)
```

### 3. Metrics (Prometheus)
```bash
pip install prometheus-fastapi-instrumentator
```

```python
from prometheus_fastapi_instrumentator import Instrumentator

Instrumentator().instrument(app).expose(app)
```

## Security Hardening

### 1. HTTPS Only
```python
from fastapi.middleware.httpsredirect import HTTPSRedirectMiddleware

if settings.ENVIRONMENT == "production":
    app.add_middleware(HTTPSRedirectMiddleware)
```

### 2. Security Headers
```bash
pip install secure
```

```python
from secure import Secure

secure_headers = Secure()

@app.middleware("http")
async def set_secure_headers(request, call_next):
    response = await call_next(request)
    secure_headers.framework.fastapi(response)
    return response
```

### 3. Input Validation
Already implemented via Pydantic schemas

### 4. SQL Injection Prevention
Already handled by SQLAlchemy ORM

## Scaling Strategy

### Horizontal Scaling
- Stateless API design ✓
- Load balancer (Nginx/AWS ALB)
- Multiple API instances
- Shared database

### Database Scaling
- Read replicas for analytics
- Connection pooling ✓
- Query optimization with indexes ✓
- Consider partitioning for large tables

### Background Jobs
- Separate worker instances
- Queue-based processing (Celery)
- Job prioritization
- Retry mechanisms ✓

## Cost Optimization

### 1. Database
- Use connection pooling ✓
- Implement query caching
- Archive old analytics data
- Use appropriate instance size

### 2. API
- Implement response caching
- Compress responses (gzip)
- Optimize AI API calls
- Batch operations where possible

### 3. Monitoring
- Set up alerts for high usage
- Monitor API response times
- Track database query performance
- Monitor scheduler job execution

## Backup Strategy

### Database Backups
```bash
# Daily automated backups
pg_dump -h host -U user -d marketing_saas > backup_$(date +%Y%m%d).sql

# Restore
psql -h host -U user -d marketing_saas < backup_20240101.sql
```

### Application Backups
- Version control (Git) ✓
- Environment variables in secure vault
- Regular database snapshots
- Media file backups (if applicable)

## Health Checks

Already implemented:
- `GET /` - Basic health check
- `GET /health` - Detailed health check

Add monitoring:
- Database connectivity
- Redis connectivity
- External API status
- Scheduler status ✓

## Rollback Plan

1. Keep previous Docker image tagged
2. Database migrations are reversible
3. Feature flags for new features
4. Blue-green deployment strategy

```bash
# Rollback migration
alembic downgrade -1

# Rollback Docker deployment
docker pull your-image:previous-tag
docker-compose up -d
```
