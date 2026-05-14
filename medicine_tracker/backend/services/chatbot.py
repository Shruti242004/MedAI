import os
import google.generativeai as genai
from dotenv import load_dotenv
import time

load_dotenv()

# Load all available Gemini API keys from environment
gemini_keys = []
for k, v in os.environ.items():
    if k.startswith("GEMINI_API_KEY") and v.strip():
        gemini_keys.append(v.strip())

# If single key exists but no numbered ones, add it
if os.getenv("GEMINI_API_KEY") and os.getenv("GEMINI_API_KEY") not in gemini_keys:
    gemini_keys.append(os.getenv("GEMINI_API_KEY"))

gemini_keys = list(set(gemini_keys))
current_key_idx = 0

if gemini_keys:
    genai.configure(api_key=gemini_keys[0])

def generate_chat_with_rotation(prompt):
    global current_key_idx
    if not gemini_keys:
        raise Exception("No API keys configured.")
        
    attempts = 0
    max_attempts = len(gemini_keys)
    
    while attempts < max_attempts:
        try:
            model = genai.GenerativeModel('gemini-flash-latest')
            response = model.generate_content(prompt)
            return response.text
        except Exception as e:
            error_str = str(e).lower()
            if "429" in error_str or "quota" in error_str or "exhausted" in error_str:
                attempts += 1
                if attempts < max_attempts:
                    current_key_idx = (current_key_idx + 1) % len(gemini_keys)
                    print(f"Chatbot Quota reached. Rotating to API Key {current_key_idx + 1}...")
                    genai.configure(api_key=gemini_keys[current_key_idx])
                    time.sleep(0.5)
                    continue
                else:
                    return "AI Error: All API keys have exhausted their quota. Please wait 60 seconds."
            else:
                return f"AI Error: {str(e)}"
    return "AI Error: Failed to generate response."

def local_medical_chat(user_message, language="en-US"):
    if not gemini_keys:
        return "System Warning: Gemini API Key not found. Please add your GEMINI_API_KEY to the .env file."
        
    prompt = f"""You are MedAI, an expert medical tracking assistant for a patient's dashboard. 
Answer the following user question clearly and accurately regarding their health, symptoms, or medicines.
Keep your answer concise and easy to understand.
Always include a disclaimer that you are an AI assistant and they should consult a physician for serious issues.
IMPORTANT: Your entire response MUST be translated into the language matching the locale code: {language}.

User context/question: {user_message}
"""
    return generate_chat_with_rotation(prompt)

