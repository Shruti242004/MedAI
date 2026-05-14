import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()
key = os.getenv("GEMINI_API_KEY")
print(f"Using Key: {key[:10]}...")

if not key:
    print("ERROR: No key found in .env")
    exit(1)

genai.configure(api_key=key)

test_models = ['gemini-1.5-flash', 'gemini-2.0-flash-exp', 'gemini-pro']

for model_name in test_models:
    print(f"\nTesting model: {model_name}")
    try:
        model = genai.GenerativeModel(model_name)
        response = model.generate_content("Say hello in one word.")
        print(f"SUCCESS: {response.text.strip()}")
        break
    except Exception as e:
        print(f"FAILED: {e}")
