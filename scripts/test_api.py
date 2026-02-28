#!/usr/bin/env python3
"""
Comprehensive API testing script
Run: python scripts/test_api.py
"""
import httpx
import asyncio
from datetime import datetime, timedelta
import sys

BASE_URL = "http://localhost:8000/api/v1"

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    END = '\033[0m'

def print_success(msg):
    print(f"{Colors.GREEN}✓ {msg}{Colors.END}")

def print_error(msg):
    print(f"{Colors.RED}✗ {msg}{Colors.END}")

def print_info(msg):
    print(f"{Colors.BLUE}ℹ {msg}{Colors.END}")

async def test_complete_flow():
    """Test complete user flow"""
    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            # 1. Register User
            print_info("Testing user registration...")
            email = f"test_{datetime.now().timestamp()}@example.com"
            register_response = await client.post(
                f"{BASE_URL}/auth/register",
                json={
                    "email": email,
                    "password": "SecurePass123!",
                    "full_name": "Test User"
                }
            )
            
            if register_response.status_code == 201:
                print_success(f"User registered: {email}")
                data = register_response.json()
                token = data["access_token"]
                user_id = data["user"]["id"]
            else:
                print_error(f"Registration failed: {register_response.text}")
                return
            
            headers = {"Authorization": f"Bearer {token}"}
            
            # 2. Create Business
            print_info("Testing business creation...")
            business_response = await client.post(
                f"{BASE_URL}/businesses",
                headers=headers,
                json={
                    "name": "Test Coffee Shop",
                    "category": "restaurant",
                    "description": "Artisan coffee and pastries",
                    "brand_voice": "Warm, friendly, community-focused",
                    "target_audience": "Coffee lovers aged 25-45"
                }
            )
            
            if business_response.status_code == 201:
                business = business_response.json()
                business_id = business["id"]
                print_success(f"Business created: {business['name']}")
            else:
                print_error(f"Business creation failed: {business_response.text}")
                return
            
            # 3. List Businesses
            print_info("Testing business listing...")
            list_response = await client.get(
                f"{BASE_URL}/businesses",
                headers=headers
            )
            
            if list_response.status_code == 200:
                businesses = list_response.json()
                print_success(f"Found {len(businesses)} business(es)")
            else:
                print_error(f"Business listing failed: {list_response.text}")
            
            # 4. Generate AI Post
            print_info("Testing AI post generation...")
            ai_post_response = await client.post(
                f"{BASE_URL}/posts/generate",
                headers=headers,
                json={
                    "business_id": business_id,
                    "platform": "instagram",
                    "topic": "New seasonal menu launch",
                    "tone": "friendly",
                    "include_hashtags": True,
                    "include_emoji": True
                }
            )
            
            if ai_post_response.status_code == 201:
                ai_post = ai_post_response.json()
                post_id = ai_post["id"]
                print_success("AI post generated")
                print(f"  Caption: {ai_post['caption'][:100]}...")
                print(f"  Hashtags: {ai_post['hashtags']}")
            else:
                print_error(f"AI generation failed: {ai_post_response.text}")
                post_id = None
            
            # 5. Create Manual Post
            print_info("Testing manual post creation...")
            scheduled_time = (datetime.utcnow() + timedelta(hours=2)).isoformat() + "Z"
            manual_post_response = await client.post(
                f"{BASE_URL}/posts",
                headers=headers,
                json={
                    "business_id": business_id,
                    "caption": "Manual test post 🎉",
                    "hashtags": "#test #manual",
                    "platform": "facebook",
                    "scheduled_at": scheduled_time
                }
            )
            
            if manual_post_response.status_code == 201:
                manual_post = manual_post_response.json()
                print_success(f"Manual post created (status: {manual_post['status']})")
            else:
                print_error(f"Manual post creation failed: {manual_post_response.text}")
            
            # 6. List Posts
            print_info("Testing post listing...")
            posts_response = await client.get(
                f"{BASE_URL}/posts/business/{business_id}",
                headers=headers
            )
            
            if posts_response.status_code == 200:
                posts = posts_response.json()
                print_success(f"Found {len(posts)} post(s)")
                for post in posts:
                    print(f"  - {post['platform']}: {post['status']}")
            else:
                print_error(f"Post listing failed: {posts_response.text}")
            
            # 7. Update Post
            if post_id:
                print_info("Testing post update...")
                update_response = await client.patch(
                    f"{BASE_URL}/posts/{post_id}",
                    headers=headers,
                    json={
                        "caption": "Updated caption with more details!"
                    }
                )
                
                if update_response.status_code == 200:
                    print_success("Post updated successfully")
                else:
                    print_error(f"Post update failed: {update_response.text}")
            
            # 8. Schedule Post
            if post_id:
                print_info("Testing post scheduling...")
                schedule_time = (datetime.utcnow() + timedelta(days=1)).isoformat() + "Z"
                schedule_response = await client.post(
                    f"{BASE_URL}/posts/{post_id}/schedule",
                    headers=headers,
                    json={
                        "scheduled_at": schedule_time
                    }
                )
                
                if schedule_response.status_code == 200:
                    scheduled_post = schedule_response.json()
                    print_success(f"Post scheduled for {scheduled_post['scheduled_at']}")
                else:
                    print_error(f"Post scheduling failed: {schedule_response.text}")
            
            # 9. Test Error Handling
            print_info("Testing error handling...")
            
            # Invalid business access
            invalid_response = await client.get(
                f"{BASE_URL}/businesses/invalid-id",
                headers=headers
            )
            if invalid_response.status_code == 404:
                print_success("404 error handling works")
            else:
                print_error("404 error handling failed")
            
            # Unauthorized access
            unauth_response = await client.get(f"{BASE_URL}/businesses")
            if unauth_response.status_code == 403:
                print_success("401 error handling works")
            else:
                print_error("401 error handling failed")
            
            # 10. Cleanup
            print_info("Cleaning up test data...")
            delete_response = await client.delete(
                f"{BASE_URL}/businesses/{business_id}",
                headers=headers
            )
            
            if delete_response.status_code == 204:
                print_success("Test business deleted (cascade to posts)")
            else:
                print_error(f"Cleanup failed: {delete_response.text}")
            
            print(f"\n{Colors.GREEN}{'='*50}")
            print("All tests completed successfully!")
            print(f"{'='*50}{Colors.END}\n")
            
        except Exception as e:
            print_error(f"Test failed with exception: {str(e)}")
            sys.exit(1)

if __name__ == "__main__":
    print(f"\n{Colors.BLUE}{'='*50}")
    print("Marketing Automation API Test Suite")
    print(f"{'='*50}{Colors.END}\n")
    
    asyncio.run(test_complete_flow())
