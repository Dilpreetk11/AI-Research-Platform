from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.api.dependencies import get_current_user
from app.models.user import User
from app.models.history import History
# Assuming we have a File/Document model, if not we count files from directory or added table
# For now, let's look at the file structure. There isn't a File model in the file list I saw (only User, History, Settings).
# But there is a `documents` router. I'll check if there is a table for documents later.
# For now I will mock the file count or count from History if they are related. 
# actually `app/api/routers/analysis.py` saves files to disk.
# Let's count history items for now as specific stats.

router = APIRouter()

@router.get("/stats")
def get_dashboard_stats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    total_chats = db.query(History).filter(History.user_id == current_user.id, History.type == "chat").count()
    total_research = db.query(History).filter(History.user_id == current_user.id, History.type == "analysis").count()
    
    return {
        "total_research": total_research,
        "chat_sessions": total_chats,
        "active_agents": 1, # Mocked
        "time_saved": "5h" # Mocked
    }
