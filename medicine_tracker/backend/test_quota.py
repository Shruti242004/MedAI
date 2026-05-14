import os
import google.generativeai as genai
from dotenv import load_dotenv
import time

load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
genai.configure(api_key=GEMINI_API_KEY)

models_to_test = [
    "gemini-2.0-flash",
    "gemini-flash-latest",
    "gemini-pro-latest",
    "gemini-flash-lite-latest"
]

for model_name in models_to_test:
    print(f"\nTesting {model_name}...")
    try:
        model = genai.GenerativeModel(model_name)
        response = model.generate_content("Hello, respond with just one word.")
        print(f"Result: {response.text.strip()}")
    except Exception as e:
        print(f"Error: {e}")
    time.sleep(1)
