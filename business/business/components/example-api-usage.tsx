'use client';

import { useState } from 'react';
import { useAuth, useBusinesses, usePosts } from '@/lib/hooks';
import { BusinessCategory, Platform } from '@/lib/types';

/**
 * Example component demonstrating API integration
 * This shows how to use the hooks in your components
 */
export function ExampleAPIUsage() {
  const { isAuthenticated, login, logout } = useAuth();
  const { businesses, createBusiness, isLoading: businessesLoading } = useBusinesses();
  const [selectedBusinessId, setSelectedBusinessId] = useState<string | null>(null);
  const { posts, generatePost, isLoading: postsLoading } = usePosts(selectedBusinessId);

  // Example: Login
  const handleLogin = async () => {
    const result = await login({
      email: 'test@example.com',
      password: 'password123'
    });

    if (result.success) {
      alert('Login successful!');
    } else {
      alert(`Login failed: ${result.error}`);
    }
  };

  // Example: Create Business
  const handleCreateBusiness = async () => {
    const result = await createBusiness({
      name: 'My Test Business',
      category: BusinessCategory.RESTAURANT,
      description: 'A test business',
      brand_voice: 'Professional and friendly',
      target_audience: 'Young professionals'
    });

    if (result.success) {
      alert('Business created!');
      setSelectedBusinessId(result.data?.id || null);
    } else {
      alert(`Failed: ${result.error}`);
    }
  };

  // Example: Generate AI Post
  const handleGeneratePost = async () => {
    if (!selectedBusinessId) {
      alert('Please select a business first');
      return;
    }

    const result = await generatePost({
      business_id: selectedBusinessId,
      platform: Platform.INSTAGRAM,
      topic: 'New product launch',
      tone: 'exciting',
      include_hashtags: true,
      include_emoji: true
    });

    if (result.success) {
      alert('Post generated!');
    } else {
      alert(`Failed: ${result.error}`);
    }
  };

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-bold">API Integration Example</h1>

      {/* Authentication Section */}
      <div className="border p-4 rounded">
        <h2 className="text-xl font-semibold mb-4">Authentication</h2>
        {isAuthenticated ? (
          <div>
            <p className="text-green-600 mb-2">✓ Authenticated</p>
            <button
              onClick={logout}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Logout
            </button>
          </div>
        ) : (
          <div>
            <p className="text-gray-600 mb-2">Not authenticated</p>
            <button
              onClick={handleLogin}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Login (Demo)
            </button>
          </div>
        )}
      </div>

      {/* Businesses Section */}
      {isAuthenticated && (
        <div className="border p-4 rounded">
          <h2 className="text-xl font-semibold mb-4">Businesses</h2>
          {businessesLoading ? (
            <p>Loading businesses...</p>
          ) : (
            <div className="space-y-4">
              <button
                onClick={handleCreateBusiness}
                className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
              >
                Create Test Business
              </button>

              <div className="space-y-2">
                {businesses.map((business) => (
                  <div
                    key={business.id}
                    className={`p-3 border rounded cursor-pointer ${selectedBusinessId === business.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'hover:bg-gray-50'
                      }`}
                    onClick={() => setSelectedBusinessId(business.id)}
                  >
                    <h3 className="font-semibold">{business.name}</h3>
                    <p className="text-sm text-gray-600">{business.category}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Posts Section */}
      {isAuthenticated && selectedBusinessId && (
        <div className="border p-4 rounded">
          <h2 className="text-xl font-semibold mb-4">Posts</h2>
          {postsLoading ? (
            <p>Loading posts...</p>
          ) : (
            <div className="space-y-4">
              <button
                onClick={handleGeneratePost}
                className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
              >
                Generate AI Post
              </button>

              <div className="space-y-2">
                {posts.map((post) => (
                  <div key={post.id} className="p-3 border rounded">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-sm font-semibold text-blue-600">
                        {post.platform}
                      </span>
                      <span className="text-xs px-2 py-1 bg-gray-200 rounded">
                        {post.status}
                      </span>
                    </div>
                    <p className="text-sm">{post.caption}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      {new Date(post.created_at).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
