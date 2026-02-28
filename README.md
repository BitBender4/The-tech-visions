# AI-Powered Digital Marketing Automation SaaS

Production-grade FastAPI backend for automated social media marketing with AI-powered content generation.

## Architecture

### Tech Stack
- **Framework**: FastAPI (async)
- **Database**: PostgreSQL (Supabase)
- **ORM**: SQLAlchemy 2.0 (async)
- **AI**: OpenAI GPT-4
- **Scheduler**: APScheduler
- **Auth**: JWT (Bearer tokens)

### Project Structure
```
app/
├── api/
│   ├── dependencies.py      # Auth dependencies
│   └── v1/
│       ├── auth.py          # Authentication endpoints
│       ├── businesses.py    # Business management
│       └── posts.py         # Post management & AI generation
├── core/
│   ├── config.py            # Settings & environment
│   └── security.py          # JWT & password hashing
├── db/
│   └── base.py              # Database session & engine
├── models/
│   ├── user.py              # User model
│   ├── business.py          # Business model
│   ├── post.py              # Post model
│   └── analytics.py         # Analytics model
├── schemas/
│   ├── user.py              # Pydantic schemas
│   ├── business.py
│   ├── post.py
│   └── analytics.py
├── services/
│   ├── auth_service.py      # Authentication logic
│   ├── business_service.py  # Business logic
│   ├── post_service.py      # Post management
│   └── ai_service.py        # OpenAI integration
├── scheduler/
│   └── post_scheduler.py    # Background job scheduler
└── main.py                  # FastAPI application
```

## Database Schema

### Relationships
- User → Business (1:many)
- Business → Post (1:many)
- Business → Analytics (1:many)
- Post → Analytics (1:1)

### Key Indexes
- `users.email` (unique)
- `businesses.owner_id` (foreign key)
- `posts.business_id` (foreign key)
- `posts.scheduled_at` (for scheduler queries)
- `posts.status` (for filtering)
- `analytics.business_id` (foreign key)
- `analytics.post_id` (unique, foreign key)

## Setup

### 1. Environment Variables
```bash
cp .env.example .env
# Edit .env with your credentials
```

### 2. Install Dependencies
```bash
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Database Migration
```bash
# Create initial migration
alembic revision --autogenerate -m "Initial migration"

# Apply migration
alembic upgrade head
```

### 4. Run Application
```bash
# Development
uvicorn app.main:app --reload

# Production
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

## API Documentation

Once running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/refresh` - Refresh access token

### Businesses
- `POST /api/v1/businesses` - Create business
- `GET /api/v1/businesses` - List user's businesses
- `GET /api/v1/businesses/{id}` - Get business
- `PATCH /api/v1/businesses/{id}` - Update business
- `DELETE /api/v1/businesses/{id}` - Delete business

### Posts
- `POST /api/v1/posts` - Create post manually
- `POST /api/v1/posts/generate` - Generate post with AI
- `GET /api/v1/posts/business/{business_id}` - List business posts
- `GET /api/v1/posts/{id}` - Get post
- `PATCH /api/v1/posts/{id}` - Update post
- `POST /api/v1/posts/{id}/schedule` - Schedule post
- `DELETE /api/v1/posts/{id}` - Delete post

## Testing API

### 1. Register User
```bash
curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securepass123",
    "full_name": "John Doe"
  }'
```

### 2. Create Business
```bash
curl -X POST http://localhost:8000/api/v1/businesses \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My Coffee Shop",
    "category": "restaurant",
    "description": "Artisan coffee and pastries",
    "brand_voice": "Friendly, warm, community-focused",
    "target_audience": "Coffee lovers aged 25-45"
  }'
```

### 3. Generate AI Post
```bash
curl -X POST http://localhost:8000/api/v1/posts/generate \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "business_id": "BUSINESS_ID",
    "platform": "instagram",
    "topic": "New seasonal latte launch",
    "tone": "friendly",
    "include_hashtags": true,
    "include_emoji": true
  }'
```

### 4. Schedule Post
```bash
curl -X POST http://localhost:8000/api/v1/posts/POST_ID/schedule \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "scheduled_at": "2024-12-25T10:00:00Z"
  }'
```

## Production Considerations

### Security
- Use strong SECRET_KEY (32+ characters)
- Enable HTTPS only
- Implement rate limiting
- Add request validation
- Use environment-specific CORS origins

### Database
- Connection pooling configured (20 connections)
- Pool pre-ping enabled for stale connections
- Proper indexes on foreign keys and query fields
- Use read replicas for analytics queries

### Scalability
- Async operations throughout
- Background job processing with APScheduler
- Stateless API (horizontal scaling ready)
- Consider Redis for caching
- Consider Celery for heavy background tasks

### Monitoring
- Add logging middleware
- Implement health checks
- Monitor database connection pool
- Track API response times
- Monitor scheduler job execution

### Next Steps
1. Implement platform API integrations (Instagram, Facebook, etc.)
2. Add analytics collection endpoints
3. Implement webhook handlers for platform events
4. Add email verification
5. Implement file upload for media
6. Add Redis caching layer
7. Implement rate limiting
8. Add comprehensive error tracking (Sentry)
9. Create admin dashboard
10. Add API documentation examples

## License
MIT
