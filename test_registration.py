import requests
import sys

url = "http://localhost:8000/api/v1/auth/register"
data = {
    "email": "test_script_user@example.com",
    "password": "password123",
    "full_name": "Test Script User"
}

try:
    print(f"Sending request to {url}...")
    response = requests.post(url, json=data)
    with open("test_result.txt", "w") as f:
        f.write(f"Status Code: {response.status_code}\n")
        f.write(f"Response: {response.text}\n")
    
    if response.status_code == 200:
        print("SUCCESS: Registration worked!")
    else:
        print("FAILURE: Registration failed.")
except Exception as e:
    with open("test_result.txt", "w") as f:
        f.write(f"ERROR: Could not connect to backend. {e}\n")
    print(f"ERROR: Could not connect to backend. {e}")
