from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from fastapi.security import OAuth2PasswordRequestForm
from datetime import timedelta
import logging
import traceback

from app.database import get_db
from app.models.user import User as DBUser
from app.models.schemas import UserCreate, User, Token
from app.auth.utils import get_password_hash, verify_password, create_access_token, ACCESS_TOKEN_EXPIRE_MINUTES

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("/register", response_model=User)
def register(user: UserCreate, db: Session = Depends(get_db)):
    logger.info(f"DEBUG: Attempting to register email: {user.email}")
    try:
        db_user = db.query(DBUser).filter(DBUser.email == user.email).first()
        if db_user:
            logger.warning("DEBUG: Email already registered")
            raise HTTPException(status_code=400, detail="Email already registered")
        
        logger.info("DEBUG: Hashing password...")
        hashed_password = get_password_hash(user.password)
        new_user = DBUser(
            email=user.email,
            hashed_password=hashed_password,
            full_name=user.full_name
        )
        logger.info("DEBUG: Adding user to DB...")
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        logger.info(f"DEBUG: User registered successfully: {new_user.id}")
        return new_user
    except Exception as e:
        logger.error(f"DEBUG: Registration failed with error: {str(e)}")
        logger.error(traceback.format_exc())
        raise e

@router.post("/token", response_model=Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    logger.info(f"DEBUG: Login attempt for: {form_data.username}")
    user = db.query(DBUser).filter(DBUser.email == form_data.username).first()
    if not user:
        logger.warning("DEBUG: User not found")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not verify_password(form_data.password, user.hashed_password):
        logger.warning("DEBUG: Password verification failed")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    logger.info("DEBUG: Creating access token...")
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    logger.info("DEBUG: Token created successfully")
    return {"access_token": access_token, "token_type": "bearer"}


