'use client';

import { useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import { Button } from './Button';
import { Card } from './Card';
import { postAPI } from '@/lib/api';
import { Platform } from '@/lib/types';
import { cn } from '@/lib/utils';

interface GeneratePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  businessId: string;
  onSuccess?: () => void;
}

export function GeneratePostModal({ isOpen, onClose, businessId, onSuccess }: GeneratePostModalProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedPost, setGeneratedPost] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    platform: Platform.INSTAGRAM,
    topic: '',
    tone: 'friendly',
    include_hashtags: true,
    include_emoji: true
  });

  const handleGenerate = async () => {
    if (!formData.topic) {
      setError('Please enter a topic');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const result = await postAPI.generate({
        business_id: businessId,
        platform: formData.platform,
        topic: formData.topic,
        tone: formData.tone,
        include_hashtags: formData.include_hashtags,
        include_emoji: formData.include_emoji
      });

      setGeneratedPost(result.caption);
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate post');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClose = () => {
    setFormData({
      platform: Platform.INSTAGRAM,
      topic: '',
      tone: 'friendly',
      include_hashtags: true,
      include_emoji: true
    });
    setGeneratedPost(null);
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <h2 className="text-2xl font-bold">Generate AI Content</h2>
            </div>
            <button
              onClick={handleClose}
              className="h-8 w-8 rounded-lg hover:bg-muted flex items-center justify-center"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm">
              {error}
            </div>
          )}

          {!generatedPost ? (
            <div className="space-y-6">
              {/* Platform Selection */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Platform</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Instagram', value: Platform.INSTAGRAM },
                    { label: 'Facebook', value: Platform.FACEBOOK },
                    { label: 'Twitter', value: Platform.TWITTER },
                    { label: 'LinkedIn', value: Platform.LINKEDIN },
                    { label: 'TikTok', value: Platform.TIKTOK }
                  ].map((platform) => (
                    <button
                      key={platform.value}
                      onClick={() => setFormData({ ...formData, platform: platform.value })}
                      className={cn(
                        "p-3 rounded-xl border text-sm font-medium transition-all",
                        formData.platform === platform.value
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border hover:border-primary/50"
                      )}
                    >
                      {platform.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Topic */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Topic or Theme</label>
                <input
                  type="text"
                  value={formData.topic}
                  onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                  placeholder="e.g. New product launch, Summer sale, Behind the scenes"
                  className="w-full h-11 rounded-lg border border-border bg-background px-3 focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              {/* Tone */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Tone</label>
                <select
                  value={formData.tone}
                  onChange={(e) => setFormData({ ...formData, tone: e.target.value })}
                  className="w-full h-11 rounded-lg border border-border bg-background px-3 focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="friendly">Friendly</option>
                  <option value="professional">Professional</option>
                  <option value="casual">Casual</option>
                  <option value="exciting">Exciting</option>
                  <option value="informative">Informative</option>
                </select>
              </div>

              {/* Options */}
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.include_hashtags}
                    onChange={(e) => setFormData({ ...formData, include_hashtags: e.target.checked })}
                    className="h-4 w-4 rounded border-border"
                  />
                  <span className="text-sm font-medium">Include hashtags</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.include_emoji}
                    onChange={(e) => setFormData({ ...formData, include_emoji: e.target.checked })}
                    className="h-4 w-4 rounded border-border"
                  />
                  <span className="text-sm font-medium">Include emojis</span>
                </label>
              </div>

              {/* Generate Button */}
              <Button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600"
              >
                {isGenerating ? (
                  <>Generating...</>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate Content
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Generated Content */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Generated Content</label>
                <div className="p-6 rounded-xl border bg-muted/20 min-h-[200px]">
                  <p className="text-base leading-relaxed whitespace-pre-wrap">{generatedPost}</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <Button
                  onClick={() => {
                    navigator.clipboard.writeText(generatedPost);
                  }}
                  variant="outline"
                  className="flex-1 h-11 rounded-xl"
                >
                  Copy to Clipboard
                </Button>
                <Button
                  onClick={() => setGeneratedPost(null)}
                  variant="outline"
                  className="flex-1 h-11 rounded-xl"
                >
                  Generate Another
                </Button>
                <Button
                  onClick={handleClose}
                  className="flex-1 h-11 rounded-xl"
                >
                  Done
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
