import sys
import os
import asyncio

# Hardcode path to verify
current_dir = os.path.dirname(os.path.abspath(__file__))
backend_dir = os.path.join(current_dir, 'backend')
sys.path.append(backend_dir)

from app.services.rag_service import rag_service
from app.core.config import settings

def ingest(filename_arg=None):
    print(f"Current working directory: {os.getcwd()}")
    print(f"Configured upload directory: {settings.UPLOAD_DIRECTORY}")
    
    # Filename to look for
    filename = filename_arg or "ML_CheatSheet_DilpreetKaur.pdf"
    
    # Check possible locations
    paths_to_check = [
        filename, # As absolute or relative path provided
        os.path.join(settings.UPLOAD_DIRECTORY, filename),
        os.path.join("backend", settings.UPLOAD_DIRECTORY, filename),
        os.path.join("backend", "data", "uploads", filename),
        os.path.join("data", "uploads", filename)
    ]
    
    file_path = None
    for p in paths_to_check:
        if os.path.exists(p):
            file_path = os.path.abspath(p)
            break
            
    if not file_path:
        print(f"File {filename} not found in checked locations: {paths_to_check}")
        return

    print(f"Found file at: {file_path}")
    print(f"Ingesting {file_path}...")
    try:
        result = rag_service.ingest_document(file_path)
        print(f"Success: {result}")
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()

    # Test Query
    print("\nTesting Query...")
    docs = rag_service.query("What is this document about?")
    print(f"Retrieved {len(docs)} documents.")
    for i, doc in enumerate(docs):
        print(f"--- Doc {i+1} ---")
        print(doc.page_content[:200] + "...")

if __name__ == "__main__":
    if len(sys.argv) > 1:
        ingest(sys.argv[1])
    else:
        ingest()
