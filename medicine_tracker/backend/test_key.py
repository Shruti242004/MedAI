import os
from dotenv import load_dotenv

load_dotenv()
key = os.getenv("GEMINI_API_KEY")
print(f"Key Found Case 1: {key[:5]}...{key[-5:] if key else 'None'}")

# Try direct loading
import google.generativeai as genai
if key:
    genai.configure(api_key=key)
    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        # Test valid key with a simple request
        response = model.generate_content("Hello")
        print(f"API Connection: Success! {response.text[:20]}...")
    except Exception as e:
        print(f"API Connection: Failed! {e}")
else:
    print("API Connection: Key is NIL")
