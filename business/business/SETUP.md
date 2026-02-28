# Frontend-Backend Connection Setup

## ✅ What's Been Done

I've created a complete API integration layer for your Next.js frontend to connect with your FastAPI backend:

### Files Created:

1. **`.env.local`** - Environment configuration
2. **`lib/types.ts`** - TypeScript types matching your backend schemas
3. **`lib/api-client.ts`** - HTTP client with automatic token management
4. **`lib/api.ts`** - API service functions for all endpoints
5. **`lib/hooks/useAuth.ts`** - Authentication hook
6. **`lib/hooks/useBusinesses.ts`** - Business management hook
7. **`lib/hooks/usePosts.ts`** - Post management hook
8. **`lib/hooks/index.ts`** - Export all hooks
9. **`components/example-api-usage.tsx`** - Example component
10. **`API_INTEGRATION.md`** - Complete usage guide

## 🚀 Quick Start

### 1. Make sure your backend is running:

```bash
# In your project root
uvicorn app.main:app --reload
```

Backend should be running at: `http://127.0.0.1:8000`

### 2. Start your frontend:

```bash
cd business/business
npm run dev
```

Frontend will run at: `http://localhost:3000`

### 3. Test the connection:

You can add the example component to any page to test:

```tsx
// In any page.tsx file
import { ExampleAPIUsage } from '@/components/example-api-usage';

export default function Page() {
  return <ExampleAPIUsage />;
}
```

## 📝 Usage in Your Components

### Authentication Example:

```tsx
'use client';

import { useAuth } from '@/lib/hooks';

export default function LoginForm() {
  const { login, isAuthenticated } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await login({
      email: 'user@example.com',
      password: 'password123'
    });

    if (result.success) {
      // Redirect to dashboard
      window.location.href = '/dashboard';
    } else {
      alert(result.error);
    }
  };

  return <form onSubmit={handleSubmit}>{/* form fields */}</form>;
}
```

### Business Management Example:

```tsx
'use client';

import { useBusinesses } from '@/lib/hooks';
import { BusinessCategory } from '@/lib/types';

export default function BusinessList() {
  const { businesses, createBusiness, isLoading } = useBusinesses();

  const handleCreate = async () => {
    await createBusiness({
      name: 'My Business',
      category: BusinessCategory.RESTAURANT,
      description: 'Description here'
    });
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      <button onClick={handleCreate}>Create Business</button>
      {businesses.map(b => (
        <div key={b.id}>{b.name}</div>
      ))}
    </div>
  );
}
```

### AI Post Generation Example:

```tsx
'use client';

import { usePosts } from '@/lib/hooks';
import { Platform } from '@/lib/types';

export default function PostGenerator({ businessId }: { businessId: string }) {
  const { posts, generatePost } = usePosts(businessId);

  const handleGenerate = async () => {
    const result = await generatePost({
      business_id: businessId,
      platform: Platform.INSTAGRAM,
      topic: 'Summer sale announcement',
      tone: 'exciting',
      include_hashtags: true,
      include_emoji: true
    });

    if (result.success) {
      console.log('Generated post:', result.data);
    }
  };

  return (
    <div>
      <button onClick={handleGenerate}>Generate AI Post</button>
      {posts.map(post => (
        <div key={post.id}>
          <p>{post.content}</p>
          <span>{post.platform}</span>
        </div>
      ))}
    </div>
  );
}
```

## 🔧 Configuration

### Backend URL
If your backend runs on a different URL, update `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://your-backend-url:port
NEXT_PUBLIC_API_PREFIX=/api/v1
```

### CORS
Your backend is already configured to allow requests from:
- `http://localhost:3000`
- `http://localhost:5173`

If you need to add more origins, update the backend `.env` file:

```env
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173,http://your-custom-url
```

## 📚 Available APIs

### Authentication
- `authAPI.register(data)` - Register new user
- `authAPI.login(data)` - Login user
- `authAPI.refresh(data)` - Refresh token
- `authAPI.logout()` - Logout user

### Businesses
- `businessAPI.create(data)` - Create business
- `businessAPI.list()` - Get all businesses
- `businessAPI.get(id)` - Get single business
- `businessAPI.update(id, data)` - Update business
- `businessAPI.delete(id)` - Delete business

### Posts
- `postAPI.create(data)` - Create post manually
- `postAPI.generate(data)` - Generate AI post
- `postAPI.listByBusiness(businessId)` - Get business posts
- `postAPI.get(id)` - Get single post
- `postAPI.update(id, data)` - Update post
- `postAPI.schedule(id, data)` - Schedule post
- `postAPI.delete(id)` - Delete post

## 🎯 Features

✅ Automatic token management
✅ Automatic token refresh on expiry
✅ Full TypeScript support
✅ React hooks for easy state management
✅ Error handling
✅ Type-safe API calls

## 📖 Documentation

See `API_INTEGRATION.md` for detailed documentation and more examples.

## 🐛 Troubleshooting

### "Network Error" or "Failed to fetch"
- Make sure backend is running: `uvicorn app.main:app --reload`
- Check backend URL in `.env.local`

### CORS Errors
- Verify backend `.env` has correct `ALLOWED_ORIGINS`
- Restart backend after changing CORS settings

### 401 Unauthorized
- Try logging in again
- Check if tokens are being stored (check browser localStorage)

## ✨ Next Steps

1. Replace the example component with your actual UI
2. Add authentication guards to protected routes
3. Implement error boundaries for better error handling
4. Add loading states and skeletons
5. Implement optimistic updates for better UX

Happy coding! 🚀
