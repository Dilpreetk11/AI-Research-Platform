import requests
import sys

def check_service(name, url):
    try:
        response = requests.get(url, timeout=5)
        if response.status_code == 200:
            print(f"[SUCCESS] {name} is running at {url}")
            return True
        else:
            print(f"[WARNING] {name} returned status code {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print(f"[ERROR] {name} is NOT running at {url}")
        return False
    except Exception as e:
        print(f"[ERROR] {name} check failed: {str(e)}")
        return False

def check_ollama_model(model_name):
    try:
        print(f"Checking Ollama model '{model_name}'...")
        response = requests.post("http://localhost:11434/api/show", json={"name": model_name}, timeout=5)
        if response.status_code == 200:
            print(f"[SUCCESS] Model '{model_name}' found.")
            return True
        elif response.status_code == 404:
            print(f"[ERROR] Model '{model_name}' NOT found. Please run 'ollama pull {model_name}'.")
            return False
        else:
             print(f"[WARNING] Ollama returned status {response.status_code}")
             return False
    except Exception as e:
        print(f"[ERROR] Could not connect to Ollama: {str(e)}")
        return False

if __name__ == "__main__":
    backend_ok = check_service("Backend API", "http://localhost:8000/health")
    ollama_ok = check_service("Ollama", "http://localhost:11434")
    
    if ollama_ok:
        chat_model_ok = check_ollama_model("llama3.2:1b")
        embed_model_ok = check_ollama_model("nomic-embed-text")
        
        print("\nTesting Ollama Embeddings...")
        try:
            embed_resp = requests.post("http://localhost:11434/api/embeddings", json={"model": "nomic-embed-text", "prompt": "test"}, timeout=10)
            if embed_resp.status_code == 200:
                print("[SUCCESS] Ollama Embeddings working.")
            else:
                print(f"[ERROR] Ollama Embeddings failed: {embed_resp.text}")
        except Exception as e:
            print(f"[ERROR] Ollama Embeddings exception: {str(e)}")

        
    print("\nTesting Chat Endpoint...")
    try:
        chat_response = requests.post("http://localhost:8000/api/v1/chat", json={"question": "Hello", "use_rag": False}, timeout=30)
        if chat_response.status_code == 200:
            print("[SUCCESS] Chat endpoint working!")
            # print("Response:", chat_response.text) # is streaming
        else:
            print(f"[ERROR] Chat endpoint failed with status {chat_response.status_code}")
            print("Response:", chat_response.text)
    except Exception as e:
        print(f"[ERROR] Chat endpoint connection failed: {str(e)}")

    if not backend_ok:
        print("\nSUGGESTION: Restart the backend server.")
        
    if not ollama_ok:
        print("\nSUGGESTION: Start Ollama application.")
