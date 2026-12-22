from fastapi import APIRouter, Depends, HTTPException
from app.core.security import get_current_user
import httpx

from app.core.config import settings

router = APIRouter()

@router.get("/nearby")
async def get_nearby_hospitals(
    lat: float,
    lng: float,
    type: str = "hospital",
    radius: int = 5000,
    current_user: dict = Depends(get_current_user)
):
    """Get nearby hospitals, neurologists, or MRI centers using Google Places API."""
    
    if not settings.GOOGLE_MAPS_API_KEY:
        # Return mock data for development
        return get_mock_hospitals(lat, lng, type)
    
    keyword_map = {
        "hospital": "hospital neurology",
        "neurologist": "neurologist",
        "mri_center": "MRI center radiology"
    }
    
    keyword = keyword_map.get(type, "hospital")
    
    url = "https://maps.googleapis.com/maps/api/place/nearbysearch/json"
    params = {
        "location": f"{lat},{lng}",
        "radius": radius,
        "type": "hospital" if type == "hospital" else "health",
        "keyword": keyword,
        "key": settings.GOOGLE_MAPS_API_KEY
    }
    
    async with httpx.AsyncClient() as client:
        response = await client.get(url, params=params)
        data = response.json()
    
    if data.get("status") not in ["OK", "ZERO_RESULTS"]:
        return get_mock_hospitals(lat, lng, type)
    
    results = []
    for place in data.get("results", [])[:10]:
        results.append({
            "place_id": place.get("place_id"),
            "name": place.get("name"),
            "address": place.get("vicinity"),
            "rating": place.get("rating"),
            "user_ratings_total": place.get("user_ratings_total"),
            "open_now": place.get("opening_hours", {}).get("open_now"),
            "location": place.get("geometry", {}).get("location"),
            "types": place.get("types", []),
            "photo_reference": place.get("photos", [{}])[0].get("photo_reference") if place.get("photos") else None
        })
    
    return {"results": results, "total": len(results)}

def get_mock_hospitals(lat: float, lng: float, type: str) -> dict:
    """Return mock hospital data for development."""
    import random
    
    names_map = {
        "hospital": ["City Neurology Hospital", "Brain & Spine Center", "Regional Medical Center", "NeuroHealth Institute"],
        "neurologist": ["Dr. Sarah Chen - Neurologist", "Dr. James Wilson Neurology", "Advanced Neurology Clinic", "Memory Care Specialists"],
        "mri_center": ["Advanced MRI Center", "Brain Imaging Institute", "Diagnostic Radiology Center", "NeuroScan Imaging"]
    }
    
    names = names_map.get(type, names_map["hospital"])
    results = []
    
    for i, name in enumerate(names):
        offset_lat = random.uniform(-0.05, 0.05)
        offset_lng = random.uniform(-0.05, 0.05)
        distance = round(random.uniform(0.5, 8.0), 1)
        
        results.append({
            "place_id": f"mock_{i}_{type}",
            "name": name,
            "address": f"{random.randint(100, 999)} Medical Drive, Healthcare District",
            "rating": round(random.uniform(3.5, 5.0), 1),
            "user_ratings_total": random.randint(50, 500),
            "open_now": random.choice([True, False]),
            "location": {"lat": lat + offset_lat, "lng": lng + offset_lng},
            "types": [type, "health", "point_of_interest"],
            "distance_km": distance,
            "phone": f"+1-555-{random.randint(100,999)}-{random.randint(1000,9999)}",
            "photo_reference": None
        })
    
    return {"results": results, "total": len(results), "is_mock": True}
