# API Testing Guide

## Quick Start Testing

### 1. Start the Server
```bash
# Activate virtual environment
source venv/bin/activate  # Windows: venv\Scripts\activate

# Run server
uvicorn app.main:app --reload
```

Server runs at: http://localhost:8000

### 2. Test with Swagger UI
Visit: http://localhost:8000/docs

Interactive API documentation with "Try it out" buttons.

## Manual Testing with cURL

### Authentication Flow

#### Register User
```bash
curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!",
    "full_name": "Test User"
  }'
```

Response:
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "token_type": "bearer",
  "user": {
    "id": "uuid-here",
    "email": "test@example.com",
    "full_name": "Test User",
    "is_active": true,
    "is_verified": false,
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

Save the `access_token` for subsequent requests.

#### Login
```bash
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!"
  }'
```

#### Refresh Token
```bash
curl -X POST http://localhost:8000/api/v1/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refresh_token": "YOUR_REFRESH_TOKEN"
  }'
```

### Business Management

Set your token:
```bash
export TOKEN="your_access_token_here"
```

#### Create Business
```bash
curl -X POST http://localhost:8000/api/v1/businesses \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Artisan Coffee Co",
    "category": "restaurant",
    "description": "Premium coffee and pastries in downtown",
    "website": "https://artisancoffee.com",
    "brand_voice": "Warm, welcoming, community-focused. We emphasize quality and sustainability.",
    "target_audience": "Coffee enthusiasts aged 25-45, professionals, students",
    "social_handles": "{\"instagram\": \"@artisancoffee\", \"facebook\": \"ArtisanCoffeeCo\"}"
  }'
```

#### List Businesses
```bash
curl -X GET http://localhost:8000/api/v1/businesses \
  -H "Authorization: Bearer $TOKEN"
```

#### Get Business
```bash
curl -X GET http://localhost:8000/api/v1/businesses/BUSINESS_ID \
  -H "Authorization: Bearer $TOKEN"
```

#### Update Business
```bash
curl -X PATCH http://localhost:8000/api/v1/businesses/BUSINESS_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "brand_voice": "Updated brand voice: More casual and fun!"
  }'
```

#### Delete Business
```bash
curl -X DELETE http://localhost:8000/api/v1/businesses/BUSINESS_ID \
  -H "Authorization: Bearer $TOKEN"
```

### Post Management

#### Generate AI Post
```bash
curl -X POST http://localhost:8000/api/v1/posts/generate \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "business_id": "BUSINESS_ID",
    "platform": "instagram",
    "topic": "Introducing our new seasonal pumpkin spice latte",
    "tone": "friendly",
    "include_hashtags": true,
    "include_emoji": true
  }'
```

#### Create Manual Post
```bash
curl -X POST http://localhost:8000/api/v1/posts \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "business_id": "BUSINESS_ID",
    "caption": "Check out our new menu! 🎉",
    "hashtags": "#coffee #cafe #foodie",
    "platform": "instagram",
    "scheduled_at": "2024-12-25T10:00:00Z"
  }'
```

#### List Business Posts
```bash
# All posts
curl -X GET "http://localhost:8000/api/v1/posts/business/BUSINESS_ID" \
  -H "Authorization: Bearer $TOKEN"

# Filter by status
curl -X GET "http://localhost:8000/api/v1/posts/business/BUSINESS_ID?status_filter=scheduled" \
  -H "Authorization: Bearer $TOKEN"

# Pagination
curl -X GET "http://localhost:8000/api/v1/posts/business/BUSINESS_ID?skip=0&limit=10" \
  -H "Authorization: Bearer $TOKEN"
```

#### Get Post
```bash
curl -X GET http://localhost:8000/api/v1/posts/POST_ID \
  -H "Authorization: Bearer $TOKEN"
```

#### Update Post
```bash
curl -X PATCH http://localhost:8000/api/v1/posts/POST_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "caption": "Updated caption with more details!",
    "hashtags": "#updated #newhashtags"
  }'
```

#### Schedule Post
```bash
curl -X POST http://localhost:8000/api/v1/posts/POST_ID/schedule \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "scheduled_at": "2024-12-25T14:30:00Z"
  }'
```

#### Delete Post
```bash
curl -X DELETE http://localhost:8000/api/v1/posts/POST_ID \
  -H "Authorization: Bearer $TOKEN"
```

## Testing with Python

### Install httpx
```bash
pip install httpx
```

### Test Script
```python
import httpx
import asyncio

BASE_URL = "http://localhost:8000/api/v1"

async def test_flow():
    async with httpx.AsyncClient() as client:
        # Register
        register_response = await client.post(
            f"{BASE_URL}/auth/register",
            json={
                "email": "test@example.com",
                "password": "SecurePass123!",
                "full_name": "Test User"
            }
        )
        print("Register:", register_response.status_code)
        data = register_response.json()
        token = data["access_token"]
        
        headers = {"Authorization": f"Bearer {token}"}
        
        # Create business
        business_response = await client.post(
            f"{BASE_URL}/businesses",
            headers=headers,
            json={
                "name": "Test Business",
                "category": "saas",
                "brand_voice": "Professional and innovative"
            }
        )
        print("Create Business:", business_response.status_code)
        business = business_response.json()
        business_id = business["id"]
        
        # Generate AI post
        post_response = await client.post(
            f"{BASE_URL}/posts/generate",
            headers=headers,
            json={
                "business_id": business_id,
                "platform": "linkedin",
                "topic": "Product launch announcement",
                "tone": "professional"
            }
        )
        print("Generate Post:", post_response.status_code)
        print("Post:", post_response.json())

asyncio.run(test_flow())
```

## Testing Scheduler

### Test Post Publishing

1. Create a post scheduled for 2 minutes from now:
```bash
# Get current time + 2 minutes in ISO format
SCHEDULED_TIME=$(date -u -d '+2 minutes' +"%Y-%m-%dT%H:%M:%SZ")

curl -X POST http://localhost:8000/api/v1/posts \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"business_id\": \"BUSINESS_ID\",
    \"caption\": \"Test scheduled post\",
    \"platform\": \"instagram\",
    \"scheduled_at\": \"$SCHEDULED_TIME\"
  }"
```

2. Check logs to see scheduler pick it up:
```bash
# Watch server logs
tail -f logs/app.log
```

3. Verify post status changed to "published":
```bash
curl -X GET http://localhost:8000/api/v1/posts/POST_ID \
  -H "Authorization: Bearer $TOKEN"
```

## Common Test Scenarios

### Scenario 1: Complete User Journey
1. Register user
2. Create business with brand details
3. Generate 5 AI posts for different platforms
4. Schedule posts throughout the week
5. Check scheduled posts list
6. Update one post
7. Delete one post

### Scenario 2: Multi-Business User
1. Register user
2. Create 3 different businesses
3. Generate posts for each business
4. Verify posts are isolated per business
5. Delete one business
6. Verify its posts are also deleted (cascade)

### Scenario 3: Error Handling
1. Try to access posts without authentication (401)
2. Try to access another user's business (404)
3. Try to schedule post in the past (400)
4. Try to register with existing email (400)
5. Try to login with wrong password (401)

### Scenario 4: AI Generation
1. Create business with detailed brand voice
2. Generate posts with different tones
3. Compare outputs
4. Test with/without hashtags
5. Test with/without emojis

## Performance Testing

### Load Testing with Apache Bench
```bash
# Install Apache Bench
sudo apt install apache2-utils

# Test registration endpoint
ab -n 100 -c 10 -p register.json -T application/json \
  http://localhost:8000/api/v1/auth/register

# Test authenticated endpoint
ab -n 1000 -c 50 -H "Authorization: Bearer $TOKEN" \
  http://localhost:8000/api/v1/businesses
```

### Load Testing with Locust
```bash
pip install locust
```

Create `locustfile.py`:
```python
from locust import HttpUser, task, between

class MarketingUser(HttpUser):
    wait_time = between(1, 3)
    
    def on_start(self):
        # Login
        response = self.client.post("/api/v1/auth/login", json={
            "email": "test@example.com",
            "password": "SecurePass123!"
        })
        self.token = response.json()["access_token"]
        self.headers = {"Authorization": f"Bearer {self.token}"}
    
    @task(3)
    def list_businesses(self):
        self.client.get("/api/v1/businesses", headers=self.headers)
    
    @task(1)
    def generate_post(self):
        self.client.post("/api/v1/posts/generate", headers=self.headers, json={
            "business_id": "BUSINESS_ID",
            "platform": "instagram",
            "topic": "Test post"
        })
```

Run:
```bash
locust -f locustfile.py --host=http://localhost:8000
```

## Troubleshooting

### Database Connection Issues
```bash
# Check PostgreSQL is running
psql -h localhost -U user -d marketing_saas

# Check connection string in .env
echo $DATABASE_URL
```

### Authentication Issues
```bash
# Verify token is valid
curl -X GET http://localhost:8000/api/v1/businesses \
  -H "Authorization: Bearer $TOKEN" -v

# Check token expiration
# Tokens expire after 30 minutes by default
```

### Scheduler Not Running
```bash
# Check logs for scheduler startup
grep "scheduler" logs/app.log

# Verify scheduler is running
curl http://localhost:8000/health
```

### AI Generation Fails
```bash
# Verify OpenAI API key
echo $OPENAI_API_KEY

# Check OpenAI API status
curl https://status.openai.com/api/v2/status.json

# Check error logs
grep "AI generation" logs/app.log
```
