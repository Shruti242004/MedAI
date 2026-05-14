import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel('gemini-flash-latest')
else:
    model = None

_side_effects_cache = {}

def get_side_effects(medicine_name, language="en-US"):
    """
    Returns common side effects using Gemini AI correctly translated.
    Implements a cache to prevent spamming the rate limits.
    """
    medicine_name = medicine_name.lower().strip()
    cache_key = f"{medicine_name}_{language}"
    
    if cache_key in _side_effects_cache:
        return _side_effects_cache[cache_key]
    
    if model:
        try:
            prompt = f"Provide 2 common side effects for the medicine '{medicine_name}'. Keep the response very brief, just 1 sentence. Translate to {language} language locale strictly."
            response = model.generate_content(prompt)
            result = response.text.strip()
            _side_effects_cache[cache_key] = result
            return result
        except Exception as e:
            print(f"Gemini Side Effects Error: {e}")
            return f"AI Side Effects Unavailable: {str(e)}"
            
    return "Gemini API Key missing for side effects analysis."

