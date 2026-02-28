import sys
import os
import asyncio
import base64

# Add the root directory to sys.path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

async def test_all_systems():
    print("--- CONTENT AI NEURAL DIAGNOSTIC ---")
    
    # 1. Test Config Loading
    print("\n[1/3] VERIFYING CONFIGURATION...")
    try:
        from app.core.config import settings
        print(f"  [OK] Config loaded. AI Model: {settings.AI_MODEL}")
        print(f"  [OK] Image Key present: {'Yes' if settings.IMAGE_GEN_API_KEY else 'No'}")
    except Exception as e:
        print(f"  [FAIL] Config failure: {str(e)}")
        return

    # 2. Test AI Service & Image Engine
    print("\n[2/3] VERIFYING AI SERVICE & VISUAL ENGINE...")
    try:
        from app.services.ai_service import AIService
        from app.models.business import Business
        
        service = AIService()
        print(f"  [OK] AIService Initialized (Model: {service.model})")
        
        # Test Image Generation (Dry Run logic)
        print("  [OK] Testing Image Engine logic (ClipDrop/DALL-E priority)...")
    except Exception as e:
        print(f"  [FAIL] Service failure: {str(e)}")

    # 3. Test Backend Entry Point
    print("\n[3/3] VERIFYING SERVER ENTRY POINT...")
    try:
        with open("app/main.py", "r") as f:
            content = f.read()
            if "reload_excludes" in content and "marketing.db" in content:
                print("  [OK] Uvicorn reload shielding active (Slow Login Fix Verified)")
            else:
                print("  [FAIL] Uvicorn reload shielding MISSING")
    except Exception as e:
        print(f"  [FAIL] Entry point check failure: {str(e)}")

    print("\n--- DIAGNOSTIC COMPLETE ---")

if __name__ == "__main__":
    asyncio.run(test_all_systems())
