from fastapi import APIRouter, UploadFile, File, HTTPException, BackgroundTasks
from app.services.rag_service import rag_service
import shutil
import os

router = APIRouter()

@router.post("/upload")
async def upload_file(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    try:
        file_path = await rag_service.save_file(file, file.filename)
        
        # Ingest into RAG logic if it's a document
        if file.filename.endswith(".pdf") or file.filename.endswith(".txt") or file.filename.endswith(".csv"):
            
            # Wrapper to log errors in background task
            def safe_ingest(path):
                try:
                    rag_service.ingest_document(path)
                except Exception as e:
                    import logging
                    logging.getLogger(__name__).error(f"Background ingestion failed for {path}: {e}")

            background_tasks.add_task(safe_ingest, file_path)
            return {"message": "File uploaded and processing started", "filename": file.filename}
        
        return {"message": "File uploaded", "filename": file.filename}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/delete/{filename}")
async def delete_file(filename: str):
    try:
        success = rag_service.delete_document(filename)
        if not success:
             raise HTTPException(status_code=404, detail="File not found or could not be deleted")
        return {"message": f"File {filename} deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
