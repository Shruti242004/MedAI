import requests

API_URL = "https://api-inference.huggingface.co/models/microsoft/trocr-base-handwritten"
try:
    with open('test_image.txt', 'wb') as f:
        f.write(b"fake image data")
    
    with open('test_image.txt', 'rb') as f:
        response = requests.post(API_URL, data=f.read(), timeout=10)
    print("STATUS", response.status_code)
    print("RESPONSE", response.json())
except Exception as e:
    print("ERROR", e)
