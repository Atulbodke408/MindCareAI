from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime
from bson import ObjectId
from app.core.database import get_database
from app.core.security import get_current_user

router = APIRouter()

@router.get("/")
async def get_users(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    db = get_database()
    users = await db.users.find({}, {"password": 0}).sort("created_at", -1).to_list(100)
    
    return [{
        "id": str(u["_id"]),
        "name": u["name"],
        "email": u["email"],
        "role": u["role"],
        "is_active": u.get("is_active", True),
        "created_at": u["created_at"]
    } for u in users]

@router.get("/doctors")
async def get_doctors(current_user: dict = Depends(get_current_user)):
    db = get_database()
    doctors = await db.users.find(
        {"role": "doctor"},
        {"password": 0}
    ).to_list(50)
    
    return [{
        "id": str(d["_id"]),
        "name": d["name"],
        "email": d["email"],
        "specialization": d.get("specialization"),
        "phone": d.get("phone")
    } for d in doctors]

@router.put("/{user_id}/toggle-status")
async def toggle_user_status(user_id: str, current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    db = get_database()
    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    new_status = not user.get("is_active", True)
    await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"is_active": new_status, "updated_at": datetime.utcnow()}}
    )
    
    return {"message": f"User {'activated' if new_status else 'deactivated'}", "is_active": new_status}

@router.delete("/{user_id}")
async def delete_user(user_id: str, current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    db = get_database()
    result = await db.users.delete_one({"_id": ObjectId(user_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {"message": "User deleted successfully"}
