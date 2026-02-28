import asyncio
import os
import json
from openai import AsyncOpenAI
from dotenv import load_dotenv

load_dotenv()

async def test_ai():
    api_key = os.getenv("OPENAI_API_KEY")
    model = "google/gemini-flash-1.5:free"
    
    print(f"Testing AI with model: {model}")
    
    client = AsyncOpenAI(
        api_key=api_key,
        base_url="https://openrouter.ai/api/v1"
    )
    
    extra_headers = {
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "Technions App Test"
    }
    
    try:
        response = await client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are a helpful assistant."},
                {"role": "user", "content": "Hello, are you working?"}
            ],
            extra_headers=extra_headers,
            temperature=0.0
        )
        print("Response received:")
        print(response.choices[0].message.content)
    except Exception as e:
        print(f"FAILED: {str(e)}")

if __name__ == "__main__":
    asyncio.run(test_ai())
