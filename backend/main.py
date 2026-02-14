from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core import config
import uvicorn
import logging
import sys

# Configure logging
logging.basicConfig(
    level=logging.DEBUG,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler("debug.log"),
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="AI Research Agent API",
    version="1.0.0",
    description="API for AI Research Assistant with RAG and Data Analysis capability"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from app.database import engine, Base
from app.auth import router as auth_router
from app.history import router as history_router
from app.api.routers import documents, chat, analysis, dashboard, settings

# Create tables
Base.metadata.create_all(bind=engine)

app.include_router(auth_router.router, prefix="/api/v1/auth", tags=["auth"])
app.include_router(history_router.router, prefix="/api/v1/history", tags=["history"])
app.include_router(documents.router, prefix="/api/v1/documents", tags=["documents"]) # Fixed prefix to be explicit if needed, or keep generic
app.include_router(chat.router, prefix="/api/v1", tags=["chat"])
app.include_router(analysis.router, prefix="/api/v1", tags=["analysis"])
app.include_router(dashboard.router, prefix="/api/v1/dashboard", tags=["dashboard"])
app.include_router(settings.router, prefix="/api/v1/settings", tags=["settings"])

@app.get("/")
async def root():
    return {"message": "AI Research Agent API is running", "status": "ok"}

from sqlalchemy.sql import text
from fastapi import Depends
from sqlalchemy.orm import Session
from app.database import get_db

@app.get("/health")
async def health_check(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        return {"status": "unhealthy", "database": "disconnected", "error": str(e)}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
