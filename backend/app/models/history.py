from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class History(Base):
    __tablename__ = "history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String, nullable=False)
    type = Column(String, nullable=False) # 'chat' or 'analysis'
    content = Column(JSON, nullable=False) # Store messages or analysis result
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="history_items")

# Update User model to include relationship (will do in next step or use separate file strategy if needed, 
# but better to update user.py if possible. For now, I'll add the back_populates to user.py via replace_file later)
