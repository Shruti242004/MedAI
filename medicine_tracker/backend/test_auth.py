import requests

try:
    res = requests.post("http://127.0.0.1:5000/api/auth/login", json={
        "username": "demo_user",
        "password": "password123"
    })
    print(f"Status: {res.status_code}")
    print(f"Response: {res.json()}")
except Exception as e:
    print(f"Error: {e}")
