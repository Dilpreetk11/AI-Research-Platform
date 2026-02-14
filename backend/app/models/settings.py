from sqlalchemy import Column, Integer, String, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class Settings(Base):
    __tablename__ = "settings"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, index=True)
    theme = Column(String, default="light")
    notifications = Column(Boolean, default=True)
    api_key = Column(String, nullable=True)
    model_preference = Column(String, default="llama3")

    user = relationship("User", back_populates="settings")
