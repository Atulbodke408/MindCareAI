"""
Alzheimer's MRI Classification Model Training Script
=====================================================
Dataset: Alzheimer MRI Preprocessed Dataset (Kaggle)
Classes: Non Demented | Very Mild Demented | Mild Demented | Moderate Demented
Architecture: CNN with Transfer Learning (EfficientNetB3)
"""

import os
import numpy as np
import tensorflow as tf
from tensorflow.keras import layers, models
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.callbacks import (
    ModelCheckpoint, EarlyStopping, ReduceLROnPlateau, TensorBoard
)
from tensorflow.keras.optimizers import Adam
import matplotlib.pyplot as plt
from sklearn.metrics import classification_report, confusion_matrix
import seaborn as sns

# ===================== CONFIG =====================
IMAGE_SIZE = 224
BATCH_SIZE = 32
EPOCHS = 50
LEARNING_RATE = 1e-4
NUM_CLASSES = 4
DATA_DIR = "dataset"   # Expected: dataset/train, dataset/val, dataset/test
MODEL_SAVE_PATH = "alzheimer_model.h5"

CLASS_NAMES = [
    "Mild_Demented",
    "Moderate_Demented",
    "Non_Demented",
    "Very_Mild_Demented"
]

# ===================== DATA =====================
def create_data_generators():
    train_datagen = ImageDataGenerator(
        rescale=1./255,
        rotation_range=20,
        width_shift_range=0.2,
        height_shift_range=0.2,
        horizontal_flip=True,
        zoom_range=0.2,
        brightness_range=[0.8, 1.2],
        fill_mode='nearest'
    )
    val_datagen = ImageDataGenerator(rescale=1./255)
    test_datagen = ImageDataGenerator(rescale=1./255)

    train_gen = train_datagen.flow_from_directory(
        os.path.join(DATA_DIR, 'train'),
        target_size=(IMAGE_SIZE, IMAGE_SIZE),
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        shuffle=True
    )
    val_gen = val_datagen.flow_from_directory(
        os.path.join(DATA_DIR, 'val'),
        target_size=(IMAGE_SIZE, IMAGE_SIZE),
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        shuffle=False
    )
    test_gen = test_datagen.flow_from_directory(
        os.path.join(DATA_DIR, 'test'),
        target_size=(IMAGE_SIZE, IMAGE_SIZE),
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        shuffle=False
    )
    return train_gen, val_gen, test_gen


# ===================== MODEL =====================
def build_model():
    """Build CNN model with EfficientNetB3 backbone."""
    # Use EfficientNetB3 as backbone
    base_model = tf.keras.applications.EfficientNetB3(
        include_top=False,
        weights='imagenet',
        input_shape=(IMAGE_SIZE, IMAGE_SIZE, 3)
    )
    base_model.trainable = False  # Freeze base initially

    model = models.Sequential([
        base_model,
        layers.GlobalAveragePooling2D(),
        layers.BatchNormalization(),
        layers.Dropout(0.4),
        layers.Dense(512, activation='relu'),
        layers.BatchNormalization(),
        layers.Dropout(0.3),
        layers.Dense(256, activation='relu'),
        layers.Dropout(0.2),
        layers.Dense(NUM_CLASSES, activation='softmax')
    ])

    model.compile(
        optimizer=Adam(learning_rate=LEARNING_RATE),
        loss='categorical_crossentropy',
        metrics=['accuracy', tf.keras.metrics.AUC(name='auc')]
    )
    return model, base_model


def build_custom_cnn():
    """Alternative: build a custom CNN from scratch."""
    inputs = layers.Input(shape=(IMAGE_SIZE, IMAGE_SIZE, 3))

    x = layers.Conv2D(32, 3, activation='relu', padding='same')(inputs)
    x = layers.BatchNormalization()(x)
    x = layers.Conv2D(32, 3, activation='relu', padding='same')(x)
    x = layers.MaxPooling2D(2)(x)
    x = layers.Dropout(0.25)(x)

    x = layers.Conv2D(64, 3, activation='relu', padding='same')(x)
    x = layers.BatchNormalization()(x)
    x = layers.Conv2D(64, 3, activation='relu', padding='same')(x)
    x = layers.MaxPooling2D(2)(x)
    x = layers.Dropout(0.25)(x)

    x = layers.Conv2D(128, 3, activation='relu', padding='same')(x)
    x = layers.BatchNormalization()(x)
    x = layers.Conv2D(128, 3, activation='relu', padding='same')(x)
    x = layers.MaxPooling2D(2)(x)
    x = layers.Dropout(0.25)(x)

    x = layers.Conv2D(256, 3, activation='relu', padding='same')(x)
    x = layers.BatchNormalization()(x)
    x = layers.MaxPooling2D(2)(x)
    x = layers.Dropout(0.3)(x)

    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dense(512, activation='relu')(x)
    x = layers.BatchNormalization()(x)
    x = layers.Dropout(0.5)(x)
    x = layers.Dense(256, activation='relu')(x)
    x = layers.Dropout(0.3)(x)
    outputs = layers.Dense(NUM_CLASSES, activation='softmax')(x)

    model = models.Model(inputs, outputs)
    model.compile(
        optimizer=Adam(learning_rate=LEARNING_RATE),
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )
    return model


# ===================== TRAINING =====================
def get_class_weights(train_gen):
    """Compute class weights for imbalanced dataset."""
    from sklearn.utils.class_weight import compute_class_weight
    classes = np.array(list(train_gen.class_indices.values()))
    class_weights = compute_class_weight('balanced', classes=classes, y=train_gen.classes)
    return dict(enumerate(class_weights))


def train():
    print("Loading datasets...")
    train_gen, val_gen, test_gen = create_data_generators()
    print(f"Train: {train_gen.n} | Val: {val_gen.n} | Test: {test_gen.n}")
    print(f"Classes: {train_gen.class_indices}")

    print("\nBuilding model...")
    model, base_model = build_model()
    model.summary()

    callbacks = [
        ModelCheckpoint(MODEL_SAVE_PATH, monitor='val_accuracy', save_best_only=True, verbose=1),
        EarlyStopping(monitor='val_loss', patience=10, restore_best_weights=True, verbose=1),
        ReduceLROnPlateau(monitor='val_loss', factor=0.5, patience=5, min_lr=1e-7, verbose=1),
        TensorBoard(log_dir='logs/phase1')
    ]

    class_weights = get_class_weights(train_gen)
    print(f"Class weights: {class_weights}")

    # Phase 1: Train top layers with frozen base
    print("\n=== Phase 1: Training top layers ===")
    history1 = model.fit(
        train_gen,
        epochs=20,
        validation_data=val_gen,
        callbacks=callbacks,
        class_weight=class_weights
    )

    # Phase 2: Fine-tune - unfreeze last 50 layers of base
    print("\n=== Phase 2: Fine-tuning base model ===")
    base_model.trainable = True
    fine_tune_at = len(base_model.layers) - 50
    for layer in base_model.layers[:fine_tune_at]:
        layer.trainable = False

    model.compile(
        optimizer=Adam(learning_rate=LEARNING_RATE / 10),
        loss='categorical_crossentropy',
        metrics=['accuracy', tf.keras.metrics.AUC(name='auc')]
    )

    callbacks[3] = TensorBoard(log_dir='logs/phase2')
    history2 = model.fit(
        train_gen,
        epochs=EPOCHS,
        initial_epoch=20,
        validation_data=val_gen,
        callbacks=callbacks,
        class_weight=class_weights
    )

    # Evaluate
    print("\n=== Evaluation ===")
    test_loss, test_acc, test_auc = model.evaluate(test_gen)
    print(f"Test Accuracy: {test_acc:.4f} | AUC: {test_auc:.4f}")

    # Classification report
    y_pred = np.argmax(model.predict(test_gen), axis=1)
    y_true = test_gen.classes
    print("\nClassification Report:")
    print(classification_report(y_true, y_pred, target_names=CLASS_NAMES))

    # Confusion Matrix
    cm = confusion_matrix(y_true, y_pred)
    plt.figure(figsize=(8, 6))
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues',
                xticklabels=CLASS_NAMES, yticklabels=CLASS_NAMES)
    plt.title("Confusion Matrix")
    plt.savefig('confusion_matrix.png', dpi=150, bbox_inches='tight')
    print("Confusion matrix saved to confusion_matrix.png")

    # Plot training history
    fig, axes = plt.subplots(1, 2, figsize=(14, 5))
    for h, label in [(history1, 'Phase 1'), (history2, 'Phase 2')]:
        axes[0].plot(h.history['accuracy'], label=f'{label} Train')
        axes[0].plot(h.history['val_accuracy'], label=f'{label} Val')
        axes[1].plot(h.history['loss'], label=f'{label} Train')
        axes[1].plot(h.history['val_loss'], label=f'{label} Val')

    axes[0].set_title('Accuracy'); axes[0].legend()
    axes[1].set_title('Loss'); axes[1].legend()
    plt.savefig('training_history.png', dpi=150, bbox_inches='tight')
    print("Training history saved to training_history.png")
    print(f"\nModel saved to {MODEL_SAVE_PATH}")


def create_mock_model():
    """Create a minimal mock model for development/testing (no real weights)."""
    print("Creating mock model for testing...")
    model = build_custom_cnn()
    model.save(MODEL_SAVE_PATH)
    print(f"Mock model saved to {MODEL_SAVE_PATH}")
    print("WARNING: This model has random weights. Train with real data for production use.")


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument('--mock', action='store_true', help='Create mock model for testing')
    args = parser.parse_args()

    if args.mock:
        create_mock_model()
    else:
        if not os.path.exists(DATA_DIR):
            print(f"ERROR: Dataset directory '{DATA_DIR}' not found!")
            print("Download dataset from: https://www.kaggle.com/datasets/tourist55/alzheimers-dataset-4-class-of-images")
            print("Organize as: dataset/train, dataset/val, dataset/test")
            print("\nTo create a mock model for testing: python train_model.py --mock")
        else:
            train()
