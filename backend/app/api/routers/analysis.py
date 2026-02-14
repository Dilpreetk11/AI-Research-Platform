from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from app.api.dependencies import get_current_user, get_db
from app.models.user import User
from app.models.history import History
from app.services.analysis_service import analysis_service
from app.models.schemas import AnalysisRequest, AnalysisResponse
import os
from app.core.config import settings

router = APIRouter()

@router.post("/analyze", response_model=AnalysisResponse)
async def analyze(
    request: AnalysisRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        # Construct full path - this assumes the file is in the upload directory
        # In a real app we'd want more robust path handling/security
        file_path = os.path.join(settings.UPLOAD_DIRECTORY, request.filename)
        
        if not os.path.exists(file_path):
             raise HTTPException(status_code=404, detail="File not found")
             
        summary = analysis_service.analyze_file(file_path)
        if "error" in summary:
            raise HTTPException(status_code=400, detail=summary["error"])
            
        # Save to history
        history_item = History(
            user_id=current_user.id,
            title=f"Analysis of {request.filename}",
            type="analysis",
            content={"filename": request.filename, "summary": summary}
        )
        db.add(history_item)
        db.commit()
        db.refresh(history_item)

        return AnalysisResponse(filename=request.filename, summary=summary)
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
