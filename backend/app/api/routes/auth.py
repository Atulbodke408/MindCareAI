from fastapi import APIRouter, HTTPException, Depends
from datetime import datetime, timedelta
from bson import ObjectId
import secrets

from app.core.database import get_database
from app.core.security import (
    verify_password, get_password_hash, create_access_token,
    get_current_user, decode_token
)
from app.schemas.schemas import (
    UserRegister, UserLogin, ForgotPassword, ResetPassword,
    ChangePassword, TokenResponse, UserResponse, ProfileUpdate
)

router = APIRouter()

def serialize_user(user: dict) -> dict:
    return {
        "id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"],
        "role": user["role"],
        "phone": user.get("phone"),
        "specialization": user.get("specialization"),
        "avatar": user.get("avatar"),
        "created_at": user["created_at"]
    }

@router.post("/register", response_model=TokenResponse)
async def register(data: UserRegister):
    db = get_database()
    
    existing = await db.users.find_one({"email": data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_doc = {
        "name": data.name,
        "email": data.email,
        "password": get_password_hash(data.password),
        "role": data.role,
        "phone": data.phone,
        "specialization": data.specialization,
        "avatar": None,
        "is_active": True,
        "reset_token": None,
        "reset_token_expires": None,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    result = await db.users.insert_one(user_doc)
    user_doc["_id"] = result.inserted_id
    
    token = create_access_token({"sub": str(result.inserted_id), "role": data.role})
    
    # Create welcome notification
    await db.notifications.insert_one({
        "user_id": str(result.inserted_id),
        "title": "Welcome to Alzheimer's AI",
        "message": f"Welcome {data.name}! Your account has been created successfully.",
        "type": "info",
        "read": False,
        "created_at": datetime.utcnow()
    })
    
    return TokenResponse(access_token=token, user=UserResponse(**serialize_user(user_doc)))

@router.post("/login", response_model=TokenResponse)
async def login(data: UserLogin):
    db = get_database()
    
    user = await db.users.find_one({"email": data.email})
    if not user or not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    if not user.get("is_active", True):
        raise HTTPException(status_code=403, detail="Account is deactivated")
    
    token = create_access_token({"sub": str(user["_id"]), "role": user["role"]})
    
    return TokenResponse(access_token=token, user=UserResponse(**serialize_user(user)))

@router.post("/forgot-password")
async def forgot_password(data: ForgotPassword):
    db = get_database()
    
    user = await db.users.find_one({"email": data.email})
    if not user:
        # Return success even if not found for security
        return {"message": "If the email exists, a reset link has been sent"}
    
    reset_token = secrets.token_urlsafe(32)
    expires = datetime.utcnow() + timedelta(hours=1)
    
    await db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {"reset_token": reset_token, "reset_token_expires": expires}}
    )
    
    # In production, send email here
    # For development, return token in response
    return {
        "message": "Password reset link sent to your email",
        "dev_token": reset_token  # Remove in production
    }

@router.post("/reset-password")
async def reset_password(data: ResetPassword):
    db = get_database()
    
    user = await db.users.find_one({
        "reset_token": data.token,
        "reset_token_expires": {"$gt": datetime.utcnow()}
    })
    
    if not user:
        raise HTTPException(status_code=400, detail="Invalid or expired reset token")
    
    await db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {
            "password": get_password_hash(data.new_password),
            "reset_token": None,
            "reset_token_expires": None,
            "updated_at": datetime.utcnow()
        }}
    )
    
    return {"message": "Password reset successfully"}

@router.get("/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return UserResponse(**serialize_user(current_user))

@router.put("/profile")
async def update_profile(data: ProfileUpdate, current_user: dict = Depends(get_current_user)):
    db = get_database()
    
    update_data = {k: v for k, v in data.dict().items() if v is not None}
    update_data["updated_at"] = datetime.utcnow()
    
    await db.users.update_one(
        {"_id": current_user["_id"]},
        {"$set": update_data}
    )
    
    updated = await db.users.find_one({"_id": current_user["_id"]})
    return {"message": "Profile updated", "user": serialize_user(updated)}

@router.post("/change-password")
async def change_password(data: ChangePassword, current_user: dict = Depends(get_current_user)):
    db = get_database()
    
    if not verify_password(data.current_password, current_user["password"]):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    
    await db.users.update_one(
        {"_id": current_user["_id"]},
        {"$set": {
            "password": get_password_hash(data.new_password),
            "updated_at": datetime.utcnow()
        }}
    )
    
    return {"message": "Password changed successfully"}

@router.get("/notifications")
async def get_notifications(current_user: dict = Depends(get_current_user)):
    db = get_database()
    
    notifications = await db.notifications.find(
        {"user_id": str(current_user["_id"])}
    ).sort("created_at", -1).limit(20).to_list(20)
    
    return [{
        "id": str(n["_id"]),
        "title": n["title"],
        "message": n["message"],
        "type": n["type"],
        "read": n["read"],
        "created_at": n["created_at"]
    } for n in notifications]

@router.put("/notifications/{notification_id}/read")
async def mark_notification_read(notification_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    await db.notifications.update_one(
        {"_id": ObjectId(notification_id)},
        {"$set": {"read": True}}
    )
    return {"message": "Notification marked as read"}
