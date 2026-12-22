from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum

class UserRole(str, Enum):
    admin = "admin"
    doctor = "doctor"
    patient = "patient"

class AlzheimerClass(str, Enum):
    non_demented = "Non Demented"
    very_mild = "Very Mild Demented"
    mild = "Mild Demented"
    moderate = "Moderate Demented"

# Auth Schemas
class UserRegister(BaseModel):
    name: str = Field(..., min_length=2)
    email: EmailStr
    password: str = Field(..., min_length=6)
    role: UserRole = UserRole.patient
    phone: Optional[str] = None
    specialization: Optional[str] = None  # for doctors

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class ForgotPassword(BaseModel):
    email: EmailStr

class ResetPassword(BaseModel):
    token: str
    new_password: str = Field(..., min_length=6)

class ChangePassword(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=6)

class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    role: str
    phone: Optional[str] = None
    specialization: Optional[str] = None
    avatar: Optional[str] = None
    created_at: datetime

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

# Patient Schemas
class PatientCreate(BaseModel):
    name: str
    age: int
    gender: str
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    medical_history: Optional[str] = None
    emergency_contact: Optional[str] = None

class PatientUpdate(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    medical_history: Optional[str] = None
    emergency_contact: Optional[str] = None

class PatientResponse(BaseModel):
    id: str
    name: str
    age: int
    gender: str
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    medical_history: Optional[str] = None
    emergency_contact: Optional[str] = None
    created_by: str
    created_at: datetime

# Prediction Schemas
class PredictionResult(BaseModel):
    class_name: str
    confidence: float
    probabilities: dict
    recommendation: str
    severity_level: int

class DoctorNote(BaseModel):
    note: str
    doctor_id: str
    doctor_name: str
    created_at: datetime

class AddDoctorNote(BaseModel):
    prediction_id: str
    note: str

class PredictionResponse(BaseModel):
    id: str
    patient_id: Optional[str] = None
    patient_name: Optional[str] = None
    original_image: str
    preprocessed_image: str
    gradcam_image: Optional[str] = None
    prediction: PredictionResult
    doctor_notes: List[DoctorNote] = []
    created_by: str
    created_at: datetime

# Report Schemas
class ReportCreate(BaseModel):
    prediction_id: str
    patient_id: Optional[str] = None
    doctor_notes: Optional[str] = None

# Chatbot Schemas
class ChatMessage(BaseModel):
    message: str
    conversation_history: Optional[List[dict]] = []

class ChatResponse(BaseModel):
    response: str
    timestamp: datetime

# Profile Update
class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    specialization: Optional[str] = None

# Notification Schema
class NotificationResponse(BaseModel):
    id: str
    user_id: str
    title: str
    message: str
    type: str
    read: bool
    created_at: datetime
