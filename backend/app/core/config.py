from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # App
    APP_NAME: str = "Alzheimer's MRI AI Detection System"
    SECRET_KEY: str = "your-secret-key-change-in-production-make-it-very-long"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours

    # MongoDB
    MONGODB_URL: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "alzheimer_ai_db"

    # Email (for password reset)
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""

    # Google Maps
    GOOGLE_MAPS_API_KEY: str = ""

    # AI Model
    MODEL_PATH: str = "ai_model/alzheimer_model.h5"
    IMAGE_SIZE: int = 224

    # Anthropic (for chatbot)
    ANTHROPIC_API_KEY: str = ""

    class Config:
        env_file = ".env"

settings = Settings()
