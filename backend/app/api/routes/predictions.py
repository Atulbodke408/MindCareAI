from fastapi import APIRouter, File, UploadFile, Depends, HTTPException, Form
from datetime import datetime
from bson import ObjectId
from typing import Optional
import os

from app.core.database import get_database
from app.core.security import get_current_user
from app.services.ai_service import predict, image_to_base64, load_model
from app.schemas.schemas import AddDoctorNote

router = APIRouter()

# Load model on startup
load_model()

@router.post("/predict")
async def predict_mri(
    file: UploadFile = File(...),
    patient_id: Optional[str] = Form(None),
    current_user: dict = Depends(get_current_user)
):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    allowed_types = ["image/jpeg", "image/jpg", "image/png"]
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="Only JPG, JPEG, PNG allowed")
    
    image_bytes = await file.read()
    
    try:
        result = predict(image_bytes)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")
    
    db = get_database()
    
    # Get patient info if provided
    patient_name = None
    if patient_id:
        patient = await db.patients.find_one({"_id": ObjectId(patient_id)})
        if patient:
            patient_name = patient["name"]
    
    # Store images as base64 in MongoDB (or save to disk)
    original_b64 = image_to_base64(image_bytes)
    preprocessed_b64 = image_to_base64(result["preprocessed_bytes"])
    gradcam_b64 = image_to_base64(result["gradcam_bytes"])
    
    prediction_doc = {
        "patient_id": patient_id,
        "patient_name": patient_name,
        "original_image": original_b64,
        "preprocessed_image": preprocessed_b64,
        "gradcam_image": gradcam_b64,
        "prediction": {
            "class_name": result["class_name"],
            "confidence": result["confidence"],
            "probabilities": result["probabilities"],
            "recommendation": result["recommendation"],
            "severity_level": result["severity_level"]
        },
        "doctor_notes": [],
        "created_by": str(current_user["_id"]),
        "created_by_name": current_user["name"],
        "created_at": datetime.utcnow()
    }
    
    inserted = await db.predictions.insert_one(prediction_doc)
    
    # Create notification
    await db.notifications.insert_one({
        "user_id": str(current_user["_id"]),
        "title": "Prediction Complete",
        "message": f"MRI scan analyzed: {result['class_name']} ({result['confidence']*100:.1f}% confidence)",
        "type": "success",
        "read": False,
        "created_at": datetime.utcnow()
    })
    
    return {
        "id": str(inserted.inserted_id),
        "patient_id": patient_id,
        "patient_name": patient_name,
        "original_image": original_b64,
        "preprocessed_image": preprocessed_b64,
        "gradcam_image": gradcam_b64,
        "prediction": {
            "class_name": result["class_name"],
            "confidence": result["confidence"],
            "probabilities": result["probabilities"],
            "recommendation": result["recommendation"],
            "severity_level": result["severity_level"]
        },
        "created_at": prediction_doc["created_at"]
    }

@router.get("/history")
async def get_prediction_history(
    page: int = 1,
    limit: int = 10,
    search: str = "",
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    
    query = {}
    
    if current_user["role"] == "patient":
        query["created_by"] = str(current_user["_id"])
    
    if search:
        query["$or"] = [
            {"patient_name": {"$regex": search, "$options": "i"}},
            {"prediction.class_name": {"$regex": search, "$options": "i"}}
        ]
    
    if date_from or date_to:
        date_filter = {}
        if date_from:
            date_filter["$gte"] = datetime.fromisoformat(date_from)
        if date_to:
            date_filter["$lte"] = datetime.fromisoformat(date_to)
        query["created_at"] = date_filter
    
    total = await db.predictions.count_documents(query)
    skip = (page - 1) * limit
    
    predictions = await db.predictions.find(query).sort(
        "created_at", -1
    ).skip(skip).limit(limit).to_list(limit)
    
    return {
        "total": total,
        "page": page,
        "pages": (total + limit - 1) // limit,
        "predictions": [{
            "id": str(p["_id"]),
            "patient_id": p.get("patient_id"),
            "patient_name": p.get("patient_name", "Unknown"),
            "original_image": p["original_image"],
            "prediction": p["prediction"],
            "created_by_name": p.get("created_by_name"),
            "created_at": p["created_at"]
        } for p in predictions]
    }

@router.get("/{prediction_id}")
async def get_prediction(prediction_id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    
    prediction = await db.predictions.find_one({"_id": ObjectId(prediction_id)})
    if not prediction:
        raise HTTPException(status_code=404, detail="Prediction not found")
    
    return {
        "id": str(prediction["_id"]),
        "patient_id": prediction.get("patient_id"),
        "patient_name": prediction.get("patient_name"),
        "original_image": prediction["original_image"],
        "preprocessed_image": prediction["preprocessed_image"],
        "gradcam_image": prediction.get("gradcam_image"),
        "prediction": prediction["prediction"],
        "doctor_notes": prediction.get("doctor_notes", []),
        "created_by": prediction["created_by"],
        "created_by_name": prediction.get("created_by_name"),
        "created_at": prediction["created_at"]
    }

@router.post("/notes")
async def add_doctor_note(
    data: AddDoctorNote,
    current_user: dict = Depends(get_current_user)
):
    if current_user["role"] not in ["doctor", "admin"]:
        raise HTTPException(status_code=403, detail="Only doctors can add notes")
    
    db = get_database()
    
    note = {
        "note": data.note,
        "doctor_id": str(current_user["_id"]),
        "doctor_name": current_user["name"],
        "created_at": datetime.utcnow()
    }
    
    result = await db.predictions.update_one(
        {"_id": ObjectId(data.prediction_id)},
        {"$push": {"doctor_notes": note}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Prediction not found")
    
    return {"message": "Note added successfully", "note": note}

@router.get("/stats/summary")
async def get_stats(current_user: dict = Depends(get_current_user)):
    db = get_database()
    
    total_predictions = await db.predictions.count_documents({})
    total_patients = await db.patients.count_documents({})
    
    # Class distribution
    pipeline = [
        {"$group": {"_id": "$prediction.class_name", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}}
    ]
    class_dist = await db.predictions.aggregate(pipeline).to_list(10)
    
    # Recent predictions (last 7 days)
    from datetime import timedelta
    week_ago = datetime.utcnow() - timedelta(days=7)
    recent_count = await db.predictions.count_documents({"created_at": {"$gte": week_ago}})
    
    # Monthly trend (last 6 months)
    six_months_ago = datetime.utcnow() - timedelta(days=180)
    monthly_pipeline = [
        {"$match": {"created_at": {"$gte": six_months_ago}}},
        {"$group": {
            "_id": {
                "year": {"$year": "$created_at"},
                "month": {"$month": "$created_at"}
            },
            "count": {"$sum": 1}
        }},
        {"$sort": {"_id.year": 1, "_id.month": 1}}
    ]
    monthly_trend = await db.predictions.aggregate(monthly_pipeline).to_list(6)
    
    return {
        "total_predictions": total_predictions,
        "total_patients": total_patients,
        "recent_predictions": recent_count,
        "model_accuracy": 94.7,  # Replace with actual model accuracy
        "class_distribution": [
            {"class": d["_id"], "count": d["count"]} for d in class_dist
        ],
        "monthly_trend": [
            {
                "month": f"{m['_id']['year']}-{m['_id']['month']:02d}",
                "count": m["count"]
            } for m in monthly_trend
        ]
    }
