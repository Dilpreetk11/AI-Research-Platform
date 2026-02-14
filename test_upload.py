import requests
import time
import os

def test_upload(filename):
    url = "http://localhost:8001/api/v1/upload"
    filepath = os.path.join("data", filename)
    
    if not os.path.exists(filepath):
        print(f"File not found: {filepath}")
        return

    print(f"Uploading {filename}...")
    start_time = time.time()
    
    try:
        with open(filepath, "rb") as f:
            files = {"file": (filename, f, "application/pdf")}
            response = requests.post(url, files=files, timeout=600)  # 10 min timeout
            
        end_time = time.time()
        duration = end_time - start_time
        
        if response.status_code == 200:
            print(f"[SUCCESS] Upload completed in {duration:.2f} seconds.")
            print("Response:", response.json())
        else:
            print(f"[ERROR] Upload failed with status {response.status_code} in {duration:.2f} seconds.")
            print("Response:", response.text)
            
    except Exception as e:
        print(f"[ERROR] Upload exception: {str(e)}")

if __name__ == "__main__":
    test_upload("test_upload.pdf")
