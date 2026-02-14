from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Any, Dict

from app.database import get_db
from app.models.user import User
from app.models.history import History
from app.api.dependencies import get_current_user

from pydantic import BaseModel

class HistoryCreate(BaseModel):
    title: str
    type: str
    content: Dict[str, Any] | List[Any]

class HistoryResponse(HistoryCreate):
    id: int
    created_at: Any
    
    class Config:
        from_attributes = True

router = APIRouter()

@router.get("/", response_model=List[HistoryResponse])
def read_history(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    history = db.query(History).filter(History.user_id == current_user.id).order_by(History.created_at.desc()).offset(skip).limit(limit).all()
    return history

@router.post("/", response_model=HistoryResponse)
def create_history_item(item: HistoryCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_history = History(**item.dict(), user_id=current_user.id)
    db.add(db_history)
    db.commit()
    db.refresh(db_history)
    return db_history

@router.delete("/{id}")
def delete_history_item(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    item = db.query(History).filter(History.id == id, History.user_id == current_user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="History item not found")
    
    db.delete(item)
    db.commit()
    return {"status": "success"}
