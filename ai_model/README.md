# Alzheimer's MRI Classification Model

## Overview
CNN-based deep learning model that classifies brain MRI scans into 4 dementia stages:
1. **Non Demented** — No cognitive impairment
2. **Very Mild Demented** — Subtle early changes
3. **Mild Demented** — Noticeable cognitive decline
4. **Moderate Demented** — Significant impairment

## Dataset
Recommended dataset: [Alzheimer MRI Dataset (4 classes)](https://www.kaggle.com/datasets/tourist55/alzheimers-dataset-4-class-of-images) on Kaggle.

Organize your dataset as:
```
dataset/
├── train/
│   ├── Non_Demented/
│   ├── Very_Mild_Demented/
│   ├── Mild_Demented/
│   └── Moderate_Demented/
├── val/
│   └── (same structure)
└── test/
    └── (same structure)
```

## Setup

```bash
cd ai_model
pip install -r requirements.txt --break-system-packages
```

## Training

**Full training (requires real dataset):**
```bash
python train_model.py

py -3.10 -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
.\venv\Scripts\python.exe train_model.py --mock
```

This runs a 2-phase transfer learning approach:
- Phase 1: Train classification head with frozen EfficientNetB3 backbone (20 epochs)
- Phase 2: Fine-tune last 50 layers of backbone (remaining epochs)

**Quick mock model (for development/testing without a dataset):**
```bash
python train_model.py --mock
```
This creates a model with random weights so you can test the full application pipeline end-to-end. Replace with a properly trained model before production use.

## Output
- `alzheimer_model.h5` — Trained Keras model (copy this into `backend/ai_model/`)
- `confusion_matrix.png` — Test set confusion matrix
- `training_history.png` — Accuracy/loss curves

## Integration
After training, copy the model file to the backend:
```bash
cp alzheimer_model.h5 ../backend/ai_model/alzheimer_model.h5
```

The backend's `app/services/ai_service.py` automatically loads this model on startup. If no model file is found, the backend falls back to mock predictions so the rest of the application remains functional for development.

## Architecture Details
- **Backbone**: EfficientNetB3 (ImageNet pretrained)
- **Input size**: 224×224×3
- **Head**: GlobalAveragePooling → Dense(512) → Dense(256) → Dense(4, softmax)
- **Regularization**: BatchNorm + Dropout (0.2–0.5)
- **Class balancing**: Computed class weights for imbalanced data
- **Explainability**: Grad-CAM implemented in `backend/app/services/ai_service.py` using the last Conv2D layer

## Expected Performance
With a properly curated dataset (~6,400 images across 4 classes), this architecture typically achieves 92–96% test accuracy.
