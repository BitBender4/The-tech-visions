# API Integration Guide

This document explains how to use the backend API in your Next.js frontend.

## Setup

### 1. Environment Variables

The `.env.local` file has been created with:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
NEXT_PUBLIC_API_PREFIX=/api/v1
```

### 2. File Structure

```
lib/
├── api.ts              # API service functions
├── api-client.ts       # HTTP client with auth
├── types.ts            # TypeScript types
├── hooks/
│   ├── index.ts        # Export all hooks
│   ├── useAuth.ts      # Authentication hook
│   ├── useBusinesses.ts # Business management hook
│   └── usePosts.ts     # Post management hook
```

## Usage Examples

### Authentication

```tsx
'use client';

import { useAuth } from '@/lib/hooks';

export default function LoginPage() {
  const { login, register, isAuthenticated } = useAuth();

  const handleLogin = async () => {
    const result = await login({
      email: 'user@example.com',
      password: 'password123'
    });

    if (result.success) {
      // Redirect to dashboard
    } else {
      console.error(result.error);
    }
  };

  const handleRegister = async () => {
    const result = await register({
      email: 'user@example.com',
      password: 'password123',
      full_name: 'John Doe'
    });

    if (result.success) {
      // Show success message
    }
  };

  return (
    <div>
      {/* Your login form */}
    </div>
  );
}
```

### Business Management

```tsx
'use client';

import { useBusinesses } from '@/lib/hooks';
import { BusinessCategory } from '@/lib/types';

export default function BusinessesPage() {
  const {
    businesses,
    isLoading,
    error,
    createBusiness,
    updateBusiness,
    deleteBusiness
  } = useBusinesses();

  const handleCreate = async () => {
    const result = await createBusiness({
      name: 'My Coffee Shop',
      category: BusinessCategory.RESTAURANT,
      description: 'Artisan coffee and pastries',
      brand_voice: 'Friendly and warm',
      target_audience: 'Coffee lovers aged 25-45'
    });

    if (result.success) {
      console.log('Business created:', result.data);
    }
  };

  const handleUpdate = async (id: string) => {
    const result = await updateBusiness(id, {
      name: 'Updated Name'
    });
  };

  const handleDelete = async (id: string) => {
    const result = await deleteBusiness(id);
  };

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {businesses.map((business) => (
        <div key={business.id}>
          <h3>{business.name}</h3>
          <p>{business.description}</p>
        </div>
      ))}
    </div>
  );
}
```

### Post Management

```tsx
'use client';

import { usePosts } from '@/lib/hooks';
import { Platform } from '@/lib/types';

export default function PostsPage({ businessId }: { businessId: string }) {
  const {
    posts,
    isLoading,
    generatePost,
    createPost,
    updatePost,
    schedulePost,
    deletePost
  } = usePosts(businessId);

  // Generate AI post
  const handleGenerate = async () => {
    const result = await generatePost({
      business_id: businessId,
      platform: Platform.INSTAGRAM,
      topic: 'New seasonal latte launch',
      tone: 'friendly',
      include_hashtags: true,
      include_emoji: true
    });

    if (result.success) {
      console.log('Post generated:', result.data);
    }
  };

  // Create manual post
  const handleCreate = async () => {
    const result = await createPost({
      business_id: businessId,
      platform: Platform.FACEBOOK,
      content: 'Check out our new menu!',
      media_url: 'https://example.com/image.jpg'
    });
  };

  // Schedule post
  const handleSchedule = async (postId: string) => {
    const result = await schedulePost(postId, {
      scheduled_at: '2024-12-25T10:00:00Z'
    });
  };

  // Update post
  const handleUpdate = async (postId: string) => {
    const result = await updatePost(postId, {
      content: 'Updated content'
    });
  };

  // Delete post
  const handleDelete = async (postId: string) => {
    const result = await deletePost(postId);
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      <button onClick={handleGenerate}>Generate AI Post</button>
      {posts.map((post) => (
        <div key={post.id}>
          <p>{post.content}</p>
          <span>{post.platform}</span>
          <span>{post.status}</span>
        </div>
      ))}
    </div>
  );
}
```

### Direct API Calls (without hooks)

```tsx
import { authAPI, businessAPI, postAPI } from '@/lib/api';

// Authentication
const loginUser = async () => {
  const tokens = await authAPI.login({
    email: 'user@example.com',
    password: 'password123'
  });
  // Tokens are automatically stored
};

// Business operations
const getBusinesses = async () => {
  const businesses = await businessAPI.list();
  return businesses;
};

// Post operations
const generateAIPost = async () => {
  const post = await postAPI.generate({
    business_id: 'business-id',
    platform: Platform.INSTAGRAM,
    topic: 'Summer sale',
    tone: 'exciting'
  });
  return post;
};
```

## Available Types

All TypeScript types are exported from `@/lib/types`:

- `BusinessCategory` - Enum for business categories
- `Platform` - Enum for social media platforms
- `PostStatus` - Enum for post statuses
- `UserCreate`, `UserLogin`, `UserResponse`
- `BusinessCreate`, `BusinessUpdate`, `BusinessResponse`
- `PostCreate`, `PostUpdate`, `PostResponse`
- `AIGenerateRequest`
- `TokenResponse`, `TokenRefresh`

## Features

### Automatic Token Management
- Access tokens are automatically included in requests
- Tokens are stored in localStorage
- Automatic token refresh on 401 errors
- Automatic retry after token refresh

### Error Handling
- All API calls return typed responses
- Errors are caught and returned in a consistent format
- Network errors are handled gracefully

### Type Safety
- Full TypeScript support
- All API responses are typed
- Enum types for categories, platforms, and statuses

## CORS Configuration

Make sure your backend allows requests from your frontend origin. The backend is already configured to allow:
- `http://localhost:3000`
- `http://localhost:5173`

If you're running on a different port, update the `ALLOWED_ORIGINS` in your backend `.env` file.

## Running the Frontend

```bash
cd business/business
npm run dev
```

The frontend will run on `http://localhost:3000` by default.

## Testing the Connection

1. Start your backend server:
   ```bash
   uvicorn app.main:app --reload
   ```

2. Start your frontend:
   ```bash
   cd business/business
   npm run dev
   ```

3. Test the connection by trying to register/login from your frontend

## Troubleshooting

### CORS Errors
- Check that backend is running on `http://127.0.0.1:8000`
- Verify `ALLOWED_ORIGINS` in backend `.env` includes your frontend URL

### 401 Unauthorized
- Check that tokens are being stored correctly
- Verify the token hasn't expired
- Try logging in again

### Network Errors
- Ensure backend server is running
- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Verify no firewall is blocking the connection
