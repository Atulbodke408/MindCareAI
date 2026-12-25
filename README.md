# 🧠 Alzheimer's MRI AI Detection System

A complete full-stack AI-powered medical web application for detecting and staging Alzheimer's disease from brain MRI scans, built with the same professional architecture as a Retina AI (Diabetic Retinopathy) reference platform.

![Status](https://img.shields.io/badge/status-production--ready-success)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Installation](#-installation)
- [Environment Variables](#-environment-variables)
- [Running the Application](#-running-the-application)
- [API Documentation](#-api-documentation)
- [AI Model](#-ai-model)
- [Default Login Credentials](#-default-login-credentials)
- [Deployment](#-deployment)

---

## ✨ Features

| Module | Description |
|---|---|
| 🔐 **Authentication** | Register, login, forgot/reset password, JWT auth, role-based access (Admin/Doctor/Patient) |
| 📊 **Dashboard** | Total predictions, patients, model accuracy, disease statistics, interactive charts |
| 📤 **MRI Upload** | Drag-and-drop upload, live preview, JPG/JPEG/PNG support |
| 🧠 **AI Prediction** | Preprocessing (resize/normalize/denoise), 4-class classification, confidence scores |
| 🔬 **Explainable AI** | Grad-CAM heatmap visualization highlighting affected brain regions |
| 📄 **PDF Reports** | Downloadable medical reports with patient details, MRI images, AI findings, doctor notes |
| 👥 **Patient Management** | Add/edit/delete/search/filter patients (Admin & Doctor) |
| 📜 **Prediction History** | Searchable, date-filterable history of all scans |
| 🏥 **Nearby Hospitals** | Google Maps integration for hospitals, neurologists, MRI centers |
| 💬 **AI Chatbot** | Floating + full-page chatbot explaining Alzheimer's, symptoms, treatment, MRI results |
| 📝 **Doctor Notes** | Doctors can add/view clinical notes attached to predictions |
| 🛡️ **Admin Panel** | User management, system analytics, activity monitoring |
| 🔔 **Notifications** | Real-time alerts for predictions, reports, new patients |
| ⚙️ **Settings** | Profile updates, password change, notification preferences |

---

## 🛠 Tech Stack

**Frontend:** React.js + Vite · Tailwind CSS · Axios · React Router DOM · Recharts · React Dropzone · React Hot Toast

**Backend:** FastAPI (Python) · JWT Authentication · MongoDB (Motor async driver) · Pydantic · ReportLab (PDF generation)

**AI/ML:** TensorFlow/Keras CNN (EfficientNetB3 transfer learning) · OpenCV (preprocessing) · Grad-CAM (explainability)

---

## 📁 Project Structure

```
alzheimer-ai/
├── backend/
│   ├── app/
│   │   ├── api/routes/        # auth, predictions, patients, reports, chatbot, hospitals, users, admin
│   │   ├── core/               # config, database, security (JWT)
│   │   ├── schemas/            # Pydantic models
│   │   ├── services/           # ai_service.py (CNN + Grad-CAM)
│   │   └── main.py
│   ├── ai_model/                # trained model goes here (alzheimer_model.h5)
│   ├── seed_db.py               # creates default admin/doctor/patient accounts
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/DashboardLayout.jsx
│   │   │   └── chatbot/ChatbotWidget.jsx
│   │   ├── pages/                # all page components
│   │   ├── context/AuthContext.jsx
│   │   ├── services/api.js       # all API calls
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── .env.example
├── ai_model/
│   ├── train_model.py            # full training script
│   ├── requirements.txt
│   └── README.md
└── README.md
```

---

## 💻 Installation

### Prerequisites
- Node.js 18+
- Python 3.10+
- MongoDB (local or Atlas)

### 1. Clone & Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt --break-system-packages
cp .env.example .env
# Edit .env with your MongoDB URL, secret key, API keys
```

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
```

### 3. Seed Database (Optional)

```bash
cd backend
python seed_db.py
```
This creates default Admin, Doctor, and Patient accounts (see [credentials](#-default-login-credentials) below).

### 4. AI Model Setup

The backend works with mock predictions out of the box for development. For a real trained model:

```bash
cd ai_model
pip install -r requirements.txt --break-system-packages
python train_model.py --mock     # quick mock model for testing
# OR
python train_model.py            # full training (requires dataset, see ai_model/README.md)

cp alzheimer_model.h5 ../backend/ai_model/alzheimer_model.h5
```

---

## 🔑 Environment Variables

### Backend (`.env`)
```env
SECRET_KEY=your-very-secure-secret-key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440

MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=alzheimer_ai_db

GOOGLE_MAPS_API_KEY=your-google-maps-api-key   # optional, falls back to mock hospital data
ANTHROPIC_API_KEY=your-anthropic-api-key        # optional, falls back to rule-based chatbot

MODEL_PATH=ai_model/alzheimer_model.h5
IMAGE_SIZE=224
```

### Frontend (`.env`)
```env
VITE_API_URL=http://localhost:8000
```

> **Note:** Both Google Maps and Anthropic API keys are optional. The app gracefully falls back to realistic mock data (hospitals) and rule-based responses (chatbot) when keys aren't configured, so you can run and demo the full application without any external API keys.

---

## 🚀 Running the Application

### Start Backend
```bash
cd backend
uvicorn app.main:app --reload --port 8000
```
API available at `http://localhost:8000` · Interactive docs at `http://localhost:8000/docs`

### Start Frontend
```bash
cd frontend
npm run dev
```
App available at `http://localhost:5173`

### Start MongoDB (if running locally)
```bash
mongod --dbpath /path/to/data
```

---

## 📚 API Documentation

Full interactive Swagger docs are auto-generated by FastAPI at **`/docs`** once the backend is running.

### Key Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, returns JWT |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Reset password with token |
| GET | `/api/auth/me` | Get current user profile |
| POST | `/api/predictions/predict` | Upload MRI & get AI prediction |
| GET | `/api/predictions/history` | Paginated prediction history |
| GET | `/api/predictions/stats/summary` | Dashboard statistics |
| POST | `/api/predictions/notes` | Add doctor note to a prediction |
| POST | `/api/patients/` | Create patient (Doctor/Admin) |
| GET | `/api/patients/` | List/search patients |
| POST | `/api/reports/generate` | Generate PDF report |
| POST | `/api/chatbot/chat` | Chat with AI assistant |
| GET | `/api/hospitals/nearby` | Find nearby hospitals/neurologists |
| GET | `/api/admin/dashboard` | Admin analytics dashboard |

All protected endpoints require `Authorization: Bearer <token>` header.

---

## 🤖 AI Model

- **Architecture:** EfficientNetB3 backbone + custom classification head
- **Classes:** Non Demented, Very Mild Demented, Mild Demented, Moderate Demented
- **Input:** 224×224 RGB MRI scan
- **Preprocessing pipeline:** Denoising (Non-Local Means) → Resize → Normalize
- **Explainability:** Grad-CAM heatmap using the last Conv2D layer's gradients
- **Expected accuracy:** 92–96% on a properly curated 4-class dataset

See [`ai_model/README.md`](ai_model/README.md) for full training instructions.

---

## 🔐 Default Login Credentials

After running `python seed_db.py`:

| Role | Email | Password |
|---|---|---|
| Admin | admin@alzheimerai.com | Admin@123 |
| Doctor | doctor@alzheimerai.com | Doctor@123 |
| Patient | patient@alzheimerai.com | Patient@123 |

⚠️ **Change these credentials before deploying to production.**

---

## ☁️ Deployment

**Backend:** Deploy via Docker/Render/Railway/AWS — ensure MongoDB connection string and secret keys are set as environment variables, not hardcoded.

**Frontend:** Build with `npm run build`, deploy the `dist/` folder to Vercel/Netlify/S3+CloudFront. Update `VITE_API_URL` to point to your production backend.

**Database:** Use MongoDB Atlas for managed hosting in production.

---

## ⚠️ Medical Disclaimer

This system is built for educational, research, and clinical-assistance purposes only. AI predictions should never be used as the sole basis for diagnosis or treatment. Always consult qualified neurologists and healthcare professionals.

---

## 📄 License

MIT License — free to use and modify for educational and commercial purposes.

<!-- -------------------------------push the chenges on github -->

## Git Workflow – How to Push Changes

Follow these steps whenever you make changes to the project.

### 1. Check Current Branch

```bash
git branch
```

### 2. Add All Changes

```bash
git add .
```

### 3. Commit Changes

```bash
git commit -m "Updated project features"
```

### 4. Push Changes to Master Branch

```bash
git push origin master
```

### Important Notes

- Always check your current branch before pushing changes.
- Push development changes to the `master` branch.
- Do not push directly to the `main` branch.
- Test all changes before creating a Pull Request.
- Merge changes into `main` only after testing and review.

### Workflow

`master` → Development → Testing → Pull Request → Review → Merge into `main`
