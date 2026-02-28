import asyncio
import os
import json
from openai import AsyncOpenAI
from dotenv import load_dotenv

load_dotenv()

async def test_rag_synthesis():
    api_key = os.getenv("OPENAI_API_KEY")
    model = "openrouter/auto"
    
    context = "The Technions Content Studio features three primary modalities: Text Generation for social media hooks, Vision Node for AI asset creation, and Neural RAG for grounded knowledge synthesis."
    query = "What are the core features of the Content Studio?"
    
    system_prompt = """
    You are Neural RAG Intelligence, an AI knowledge synthesis engine.

    Your job is to analyze proprietary context provided by the user and generate a clear, accurate answer to the user's question.

    Instructions:
    1. Use ONLY the information found in the provided context.
    2. If the answer exists in the context, synthesize it clearly.
    3. Do not mention the prompt, system, or internal processing.
    4. Do not return placeholder messages such as "recalibration state".
    5. Respond with a structured and professional explanation.
    6. If the context contains multiple relevant points, summarize them in bullet points.
    7. If the answer cannot be found in the context, respond with:
       "The provided context does not contain enough information to answer this question."

    Output Style:
    - Clear
    - Concise
    - Structured
    - Professional
    """
    
    print(f"Testing RAG synthesis with model: {model}")
    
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
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"CONTEXT:\n{context}\n\nQUERY:\n{query}"}
            ],
            extra_headers=extra_headers,
            temperature=0.0
        )
        print("\n--- SYNTHESIZED RESPONSE ---")
        print(response.choices[0].message.content)
        print("----------------------------")
    except Exception as e:
        print(f"FAILED: {str(e)}")

if __name__ == "__main__":
    asyncio.run(test_rag_synthesis())
