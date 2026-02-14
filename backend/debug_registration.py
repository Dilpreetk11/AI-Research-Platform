from fastapi.testclient import TestClient
from main import app
import sys

client = TestClient(app)

print("Attempting to register via TestClient...")
try:
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": "debug_user@example.com",
            "password": "password123",
            "full_name": "Debug User"
        }
    )
    print(f"Status Code: {response.status_code}")
    print(f"Response JSON: {response.json()}")
except Exception as e:
    print(f"CRITICAL EXCEPTION CAUGHT: {e}")
    import traceback
    traceback.print_exc()
