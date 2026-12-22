"""
Seed script to create an initial admin user and sample data.
Run with: python seed_db.py
"""
import asyncio
from datetime import datetime
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
import sys
import os

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from app.core.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def seed():
    client = AsyncIOMotorClient("mongodb://127.0.0.1:27017")
    db = client["alzheimer_ai_db"]

    # Check if admin already exists
    existing_admin = await db.users.find_one({"email": "admin@alzheimerai.com"})
    if existing_admin:
        print("Admin user already exists. Skipping seed.")
        client.close()
        return

    # Create admin user
    admin = {
        "name": "System Administrator",
        "email": "admin@alzheimerai.com",
        "password": pwd_context.hash("Admin@123"),
        "role": "admin",
        "phone": "+91-9999999999",
        "specialization": None,
        "avatar": None,
        "is_active": True,
        "reset_token": None,
        "reset_token_expires": None,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    await db.users.insert_one(admin)
    print("✓ Admin created: admin@alzheimerai.com / Admin@123")

    # Create sample doctor
    doctor = {
        "name": "Dr. Sarah Chen",
        "email": "doctor@alzheimerai.com",
        "password": pwd_context.hash("Doctor@123"),
        "role": "doctor",
        "phone": "+91-8888888888",
        "specialization": "Neurologist",
        "avatar": None,
        "is_active": True,
        "reset_token": None,
        "reset_token_expires": None,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    await db.users.insert_one(doctor)
    print("✓ Doctor created: doctor@alzheimerai.com / Doctor@123")

    # Create sample patient
    patient_user = {
        "name": "John Patient",
        "email": "patient@alzheimerai.com",
        "password": pwd_context.hash("Patient@123"),
        "role": "patient",
        "phone": "+91-7777777777",
        "specialization": None,
        "avatar": None,
        "is_active": True,
        "reset_token": None,
        "reset_token_expires": None,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    await db.users.insert_one(patient_user)
    print("✓ Patient user created: patient@alzheimerai.com / Patient@123")

    # Create sample patient records
    sample_patients = [
        {"name": "Robert Williams", "age": 72, "gender": "Male", "phone": "+91-9000000001",
         "email": "robert@example.com", "address": "123 Health St, Mumbai",
         "medical_history": "Hypertension, family history of dementia",
         "emergency_contact": "Jane Williams +91-9000000011",
         "created_by": str(admin.get("_id", "")), "created_by_name": "System Administrator",
         "created_at": datetime.utcnow(), "updated_at": datetime.utcnow()},
        {"name": "Margaret Davis", "age": 68, "gender": "Female", "phone": "+91-9000000002",
         "email": "margaret@example.com", "address": "456 Wellness Ave, Pune",
         "medical_history": "Type 2 Diabetes, mild memory concerns reported by family",
         "emergency_contact": "Tom Davis +91-9000000012",
         "created_by": str(admin.get("_id", "")), "created_by_name": "System Administrator",
         "created_at": datetime.utcnow(), "updated_at": datetime.utcnow()},
    ]
    await db.patients.insert_many(sample_patients)
    print(f"✓ {len(sample_patients)} sample patients created")

    print("\n🎉 Database seeded successfully!")
    print("\nLogin credentials:")
    print("  Admin:   admin@alzheimerai.com   / Admin@123")
    print("  Doctor:  doctor@alzheimerai.com  / Doctor@123")
    print("  Patient: patient@alzheimerai.com / Patient@123")

    client.close()

if __name__ == "__main__":
    asyncio.run(seed())
