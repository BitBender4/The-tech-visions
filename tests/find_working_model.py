import asyncio
import os
import json
from openai import AsyncOpenAI
from dotenv import load_dotenv

load_dotenv()

async def test_multi_models():
    api_key = os.getenv("OPENAI_API_KEY")
    models = [
        "meta-llama/llama-3.1-8b-instruct:free",
        "google/gemini-pro-1.5",
        "openrouter/auto",
        "mistralai/mistral-7b-instruct:free"
    ]
    
    print(f"Testing multiple models with key ending in: ...{api_key[-5:]}")
    
    client = AsyncOpenAI(
        api_key=api_key,
        base_url="https://openrouter.ai/api/v1"
    )
    
    extra_headers = {
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "Technions App Test"
    }
    
    for model in models:
        print(f"\n--- Testing Model: {model} ---")
        try:
            response = await client.chat.completions.create(
                model=model,
                messages=[
                    {"role": "system", "content": "You are a helpful assistant."},
                    {"role": "user", "content": "Hello, answer with 'OK' if you work."}
                ],
                extra_headers=extra_headers,
                temperature=0.0,
                max_tokens=10
            )
            print(f"SUCCESS: {response.choices[0].message.content}")
        except Exception as e:
            print(f"FAILED for {model}: {str(e)}")

if __name__ == "__main__":
    asyncio.run(test_multi_models())
