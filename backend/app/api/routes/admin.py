from fastapi import APIRouter, Depends
from datetime import datetime, timedelta
from app.core.database import get_database
from app.core.security import require_admin

router = APIRouter()

@router.get("/dashboard")
async def admin_dashboard(current_user: dict = Depends(require_admin)):
    db = get_database()
    
    total_users = await db.users.count_documents({})
    total_patients = await db.patients.count_documents({})
    total_predictions = await db.predictions.count_documents({})
    total_reports = await db.reports.count_documents({})
    
    doctors_count = await db.users.count_documents({"role": "doctor"})
    patients_users = await db.users.count_documents({"role": "patient"})
    
    week_ago = datetime.utcnow() - timedelta(days=7)
    new_users_week = await db.users.count_documents({"created_at": {"$gte": week_ago}})
    new_predictions_week = await db.predictions.count_documents({"created_at": {"$gte": week_ago}})
    
    # Recent activity
    recent_predictions = await db.predictions.find({}).sort("created_at", -1).limit(5).to_list(5)
    recent_users = await db.users.find({}, {"password": 0}).sort("created_at", -1).limit(5).to_list(5)
    
    # Class distribution
    class_pipeline = [
        {"$group": {"_id": "$prediction.class_name", "count": {"$sum": 1}}}
    ]
    class_dist = await db.predictions.aggregate(class_pipeline).to_list(10)
    
    return {
        "stats": {
            "total_users": total_users,
            "total_patients": total_patients,
            "total_predictions": total_predictions,
            "total_reports": total_reports,
            "doctors_count": doctors_count,
            "patients_users_count": patients_users,
            "new_users_this_week": new_users_week,
            "new_predictions_this_week": new_predictions_week,
            "model_accuracy": 94.7
        },
        "class_distribution": [{"class": d["_id"], "count": d["count"]} for d in class_dist],
        "recent_predictions": [{
            "id": str(p["_id"]),
            "class_name": p["prediction"]["class_name"],
            "confidence": p["prediction"]["confidence"],
            "created_by_name": p.get("created_by_name"),
            "created_at": p["created_at"]
        } for p in recent_predictions],
        "recent_users": [{
            "id": str(u["_id"]),
            "name": u["name"],
            "email": u["email"],
            "role": u["role"],
            "created_at": u["created_at"]
        } for u in recent_users]
    }
