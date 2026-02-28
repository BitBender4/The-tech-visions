import logging
import json
import base64
import httpx
import re
from typing import List, Optional, Dict, Any
from openai import AsyncOpenAI
from app.core.config import settings
from app.models.business import Business
from app.schemas.post import Platform

logger = logging.getLogger(__name__)


class AIService:
    """AI Service handling content and image generation"""
    
    def __init__(self):
        # OpenRouter support detection
        is_openrouter = "sk-or-v1-" in settings.OPENAI_API_KEY
        base_url = "https://openrouter.ai/api/v1" if is_openrouter else None
        
        self.client = AsyncOpenAI(
            api_key=settings.OPENAI_API_KEY,
            base_url=base_url
        )
        
        self.extra_headers = {
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "Technions App"
        }
        
        if is_openrouter:
            self.model = settings.AI_MODEL
        else:
            self.model = settings.AI_MODEL if "gpt" in settings.AI_MODEL else "gpt-4-turbo-preview"
    
    async def generate_caption(
        self,
        business: Business,
        platform: Platform,
        topic: str,
        tone: str = "professional",
        include_hashtags: bool = True,
        include_emoji: bool = True
    ) -> Dict:
        brand_context = f"Brand: {business.name}\n"
        if business.description:
            brand_context += f"Description: {business.description}\n"
        if business.brand_voice:
            brand_context += f"Brand Voice: {business.brand_voice}\n"
        if business.target_audience:
            brand_context += f"Target Audience: {business.target_audience}\n"
        
        platform_guidelines = self._get_platform_guidelines(platform)
        
        system_prompt = f"You are a Tier-1 Social Media Strategist. Brand: {brand_context}. Platform: {platform_guidelines}"
        user_prompt = f"TOPIC: {topic}\nTone: {tone}"
        
        response = await self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            extra_headers=self.extra_headers
        )
        
        content = response.choices[0].message.content
        return {
            "caption": content.split("Hashtags:")[0].replace("Caption:", "").strip(),
            "hashtags": content.split("Hashtags:")[-1].strip() if "Hashtags:" in content else "",
            "model": self.model
        }

    async def generate_image(self, business: Business, prompt: str, platform: Platform = Platform.INSTAGRAM, style: str = "photorealistic", aspect_ratio: str = "1:1") -> Dict:
        enhanced_prompt = f"Professional {style} content for {business.name}. {prompt}."
        response = await self.client.images.generate(model="dall-e-3", prompt=enhanced_prompt, size="1024x1024", n=1)
        return {"image_url": response.data[0].url, "revised_prompt": response.data[0].revised_prompt}

    async def analyze_image(self, image_url: str, user_prompt: Optional[str] = None) -> Dict:
        response = await self.client.chat.completions.create(
            model="google/gemini-flash-1.5:free" if "openrouter" in settings.AI_MODEL else "gpt-4-vision-preview",
            messages=[{"role": "user", "content": [{"type": "text", "text": user_prompt or "Analyze image"}, {"type": "image_url", "image_url": {"url": image_url}}]}],
            extra_headers=self.extra_headers,
            max_tokens=500
        )
        return {"analysis": response.choices[0].message.content, "suggestions": [], "detected_objects": []}

    async def synthesize_knowledge(self, retrieved_documents: str, user_question: str) -> Dict:
        response = await self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "system", "content": settings.RAG_SYSTEM_PROMPT}, {"role": "user", "content": f"CONTEXT:\n{retrieved_documents}\n\nQUERY:\n{user_question}"}],
            extra_headers=self.extra_headers,
            temperature=0.0
        )
        return {"answer": response.choices[0].message.content, "status": "success"}

    async def audit_brand_presence(self, business_name: str, description: str, category: str, website_url: Optional[str] = None) -> Dict[str, Any]:
        web_context = ""
        if website_url:
            try:
                scrape_url = website_url if website_url.startswith(("http://", "https://")) else f"https://{website_url}"
                async with httpx.AsyncClient() as client:
                    res = await client.get(scrape_url, timeout=10.0)
                    if res.status_code == 200:
                        title_match = re.search(r'<title>(.*?)</title>', res.text, re.IGNORECASE)
                        title = title_match.group(1) if title_match else ""
                        clean_text = re.sub(r'<(script|style).*?>.*?</\1>', '', res.text, flags=re.DOTALL | re.IGNORECASE)
                        clean_text = re.sub(r'<.*?>', ' ', clean_text)
                        body_text = ' '.join(clean_text.split()[:100])
                        web_context = f"\n[WEBSITE SURFACE]\nTitle: {title}\nContent: {body_text}\n"
            except Exception as e:
                logger.warning(f"Audit scraping failed: {str(e)}")

        system_prompt = "You are the Neural Brand Auditor. Return ONLY a valid JSON object with keys: market_position, growth_velocity, sentiment_score, strategic_gaps (list of strings), and recommended_pivot."
        user_content = f"Brand: {business_name}\nCategory: {category}\nDesc: {description}\n{web_context}"

        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "system", "content": system_prompt}, {"role": "user", "content": user_content}],
                temperature=0.0,
                response_format={"type": "json_object"},
                extra_headers=self.extra_headers
            )
            return json.loads(response.choices[0].message.content)
        except Exception as e:
            logger.error(f"Neural Audit error: {str(e)}")
            return {"market_position": "Scanning Intelligence...", "growth_velocity": "Calibrating", "sentiment_score": 50, "strategic_gaps": ["Proprietary context suggests potential"], "recommended_pivot": "Retain Current Strategy"}

    def _get_platform_guidelines(self, platform: Platform) -> str:
        guidelines = {Platform.INSTAGRAM: "Use hooks.", Platform.LINKEDIN: "Thought leadership.", Platform.TWITTER: "Concise.", Platform.FACEBOOK: "Community."}
        return guidelines.get(platform, "Optimized.")
