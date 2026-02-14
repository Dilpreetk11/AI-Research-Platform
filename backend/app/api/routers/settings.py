from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.database import get_db
from app.api.dependencies import get_current_user
from app.models.user import User
from app.models.settings import Settings

router = APIRouter()

class SettingsUpdate(BaseModel):
    theme: str
    notifications: bool
    model_preference: str

@router.get("/")
def get_settings(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    settings = db.query(Settings).filter(Settings.user_id == current_user.id).first()
    if not settings:
        # Create default settings if not exists
        settings = Settings(user_id=current_user.id)
        db.add(settings)
        db.commit()
        db.refresh(settings)
    
    return {
        "theme": settings.theme,
        "notifications": settings.notifications,
        "model_preference": settings.model_preference
    }

@router.put("/")
def update_settings(settings_update: SettingsUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    settings = db.query(Settings).filter(Settings.user_id == current_user.id).first()
    if not settings:
        settings = Settings(user_id=current_user.id)
        db.add(settings)
    
    settings.theme = settings_update.theme
    settings.notifications = settings_update.notifications
    settings.model_preference = settings_update.model_preference
    
    db.commit()
    db.refresh(settings)
    return settings
