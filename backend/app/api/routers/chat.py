from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from app.api.dependencies import get_current_user, get_db
from app.models.user import User
from app.models.history import History
from app.services.ollama_service import ollama_service
from app.models.schemas import ChatRequest, ChatResponse

router = APIRouter()

from fastapi.responses import StreamingResponse
import json

from app.database import SessionLocal

@router.post("/chat")
async def chat(
    request: ChatRequest,
    current_user: User = Depends(get_current_user),
):
    # Note: We removed db dependency here because we will use a new session in the generator
    
    async def response_generator():
        full_response = ""
        async for chunk in ollama_service.generate_response_stream(request.question, request.use_rag):
            full_response += chunk
            yield chunk
        
        # Save to history using a fresh session to avoid closed cursor issues
        with SessionLocal() as db:
            try:
                history_item = History(
                    user_id=current_user.id,
                    title=request.question[:50] + "..." if len(request.question) > 50 else request.question,
                    type="chat",
                    content={"question": request.question, "answer": full_response, "use_rag": request.use_rag}
                )
                db.add(history_item)
                db.commit()
            except Exception as e:
                print(f"Error saving history: {e}")

    return StreamingResponse(response_generator(), media_type="text/plain")
