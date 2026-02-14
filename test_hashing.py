from passlib.context import CryptContext
import logging
import sys

# Configure logging to stdout
logging.basicConfig(stream=sys.stdout, level=logging.DEBUG)

print("Testing Argon2 hashing...")

try:
    pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")
    hash = pwd_context.hash("password123")
    print(f"Hash created successfully: {hash}")
    
    verify = pwd_context.verify("password123", hash)
    print(f"Verification result: {verify}")
    
except Exception as e:
    print(f"CRITICAL ERROR: {e}")
    import traceback
    traceback.print_exc()
