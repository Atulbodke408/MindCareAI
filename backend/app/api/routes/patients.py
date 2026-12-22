from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime
from bson import ObjectId
from typing import Optional

from app.core.database import get_database
from app.core.security import get_current_user, require_doctor_or_admin
from app.schemas.schemas import PatientCreate, PatientUpdate

router = APIRouter()

def serialize_patient(p: dict) -> dict:
    return {
        "id": str(p["_id"]),
        "name": p["name"],
        "age": p["age"],
        "gender": p["gender"],
        "phone": p.get("phone"),
        "email": p.get("email"),
        "address": p.get("address"),
        "medical_history": p.get("medical_history"),
        "emergency_contact": p.get("emergency_contact"),
        "created_by": p.get("created_by"),
        "created_at": p["created_at"]
    }

@router.post("/")
async def create_patient(
    data: PatientCreate,
    current_user: dict = Depends(require_doctor_or_admin)
):
    db = get_database()
    
    patient_doc = {
        **data.dict(),
        "created_by": str(current_user["_id"]),
        "created_by_name": current_user["name"],
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    result = await db.patients.insert_one(patient_doc)
    patient_doc["_id"] = result.inserted_id
    
    # Notification
    await db.notifications.insert_one({
        "user_id": str(current_user["_id"]),
        "title": "New Patient Added",
        "message": f"Patient {data.name} has been added successfully.",
        "type": "info",
        "read": False,
        "created_at": datetime.utcnow()
    })
    
    return {"message": "Patient created", "patient": serialize_patient(patient_doc)}

@router.get("/")
async def get_patients(
    page: int = 1,
    limit: int = 10,
    search: str = "",
    gender: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    query = {}
    
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"email": {"$regex": search, "$options": "i"}},
            {"phone": {"$regex": search, "$options": "i"}}
        ]
    
    if gender:
        query["gender"] = gender
    
    total = await db.patients.count_documents(query)
    skip = (page - 1) * limit
    patients = await db.patients.find(query).sort("created_at", -1).skip(skip).limit(limit).to_list(limit)
    
    return {
        "total": total,
        "page": page,
        "pages": (total + limit - 1) // limit,
        "patients": [serialize_patient(p) for p in patients]
    }

@router.get("/{patient_id}")
async def get_patient(patient_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    patient = await db.patients.find_one({"_id": ObjectId(patient_id)})
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return serialize_patient(patient)

@router.put("/{patient_id}")
async def update_patient(
    patient_id: str,
    data: PatientUpdate,
    current_user: dict = Depends(require_doctor_or_admin)
):
    db = get_database()
    
    update_data = {k: v for k, v in data.dict().items() if v is not None}
    update_data["updated_at"] = datetime.utcnow()
    
    result = await db.patients.update_one(
        {"_id": ObjectId(patient_id)},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    updated = await db.patients.find_one({"_id": ObjectId(patient_id)})
    return {"message": "Patient updated", "patient": serialize_patient(updated)}

@router.delete("/{patient_id}")
async def delete_patient(patient_id: str, current_user: dict = Depends(require_doctor_or_admin)):
    db = get_database()
    
    result = await db.patients.delete_one({"_id": ObjectId(patient_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    return {"message": "Patient deleted successfully"}

@router.get("/{patient_id}/predictions")
async def get_patient_predictions(patient_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    
    predictions = await db.predictions.find(
        {"patient_id": patient_id}
    ).sort("created_at", -1).to_list(100)
    
    return [{
        "id": str(p["_id"]),
        "prediction": p["prediction"],
        "original_image": p["original_image"],
        "created_at": p["created_at"]
    } for p in predictions]
