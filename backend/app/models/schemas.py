from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class ChatRequest(BaseModel):
    question: str
    use_rag: bool = True

class ChatResponse(BaseModel):
    response: str
    context_used: bool

class AnalysisRequest(BaseModel):
    filename: str

class AnalysisResponse(BaseModel):
    filename: str
    summary: Dict[str, Any]

class UserBase(BaseModel):
    email: str

class UserCreate(UserBase):
    password: str
    full_name: Optional[str] = None

class UserLogin(UserBase):
    password: str

class User(UserBase):
    id: int
    is_active: bool
    created_at: Any
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

