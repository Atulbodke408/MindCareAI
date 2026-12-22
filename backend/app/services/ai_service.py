import numpy as np
import cv2
import os
import base64
from PIL import Image
import io
from typing import Tuple, Dict
import tensorflow as tf

from app.core.config import settings

CLASS_NAMES = ["Non Demented", "Very Mild Demented", "Mild Demented", "Moderate Demented"]

RECOMMENDATIONS = {
    "Non Demented": (
        "No signs of dementia detected. Continue regular health checkups. "
        "Maintain a healthy lifestyle with regular exercise, balanced diet, "
        "and mental stimulation activities."
    ),
    "Very Mild Demented": (
        "Very mild cognitive changes detected. Recommend cognitive assessments "
        "every 6 months. Start memory enhancement exercises. Consult a neurologist "
        "for personalized care plan."
    ),
    "Mild Demented": (
        "Mild dementia detected. Immediate consultation with a neurologist is recommended. "
        "Begin medication evaluation with your healthcare provider. Engage in structured "
        "cognitive therapy and support groups."
    ),
    "Moderate Demented": (
        "Moderate dementia detected. Urgent neurological intervention required. "
        "Comprehensive care planning needed including medication management, "
        "caregiver support, and safety assessment for daily living."
    )
}

SEVERITY_LEVELS = {
    "Non Demented": 0,
    "Very Mild Demented": 1,
    "Mild Demented": 2,
    "Moderate Demented": 3
}

model = None

def load_model():
    global model
    if model is None and os.path.exists(settings.MODEL_PATH):
        try:
            model = tf.keras.models.load_model(settings.MODEL_PATH)
            print(f"Model loaded from {settings.MODEL_PATH}")
        except Exception as e:
            print(f"Could not load model: {e}")
    return model

def preprocess_image(image_bytes: bytes) -> Tuple[np.ndarray, bytes]:
    """Preprocess MRI image for prediction."""
    # Decode image
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    # Denoising
    denoised = cv2.fastNlMeansDenoisingColored(img, None, 10, 10, 7, 21)
    
    # Resize
    resized = cv2.resize(denoised, (settings.IMAGE_SIZE, settings.IMAGE_SIZE))
    
    # Normalize
    normalized = resized.astype(np.float32) / 255.0
    
    # Convert preprocessed image to bytes for storage
    preprocessed_rgb = cv2.cvtColor(resized, cv2.COLOR_BGR2RGB)
    pil_img = Image.fromarray(preprocessed_rgb)
    buf = io.BytesIO()
    pil_img.save(buf, format='PNG')
    preprocessed_bytes = buf.getvalue()
    
    return np.expand_dims(normalized, axis=0), preprocessed_bytes

def generate_gradcam(image_bytes: bytes, class_idx: int) -> bytes:
    """Generate Grad-CAM heatmap for the predicted class."""
    global model
    if model is None:
        return generate_mock_gradcam(image_bytes)
    
    try:
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        img_resized = cv2.resize(img, (settings.IMAGE_SIZE, settings.IMAGE_SIZE))
        img_array = np.expand_dims(img_resized.astype(np.float32) / 255.0, axis=0)
        
        # Find last conv layer
        last_conv_layer = None
        for layer in reversed(model.layers):
            if isinstance(layer, tf.keras.layers.Conv2D):
                last_conv_layer = layer
                break
        
        if last_conv_layer is None:
            return generate_mock_gradcam(image_bytes)
        
        grad_model = tf.keras.models.Model(
            inputs=model.inputs,
            outputs=[last_conv_layer.output, model.output]
        )
        
        with tf.GradientTape() as tape:
            conv_outputs, predictions = grad_model(img_array)
            loss = predictions[:, class_idx]
        
        grads = tape.gradient(loss, conv_outputs)
        pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))
        conv_outputs = conv_outputs[0]
        heatmap = conv_outputs @ pooled_grads[..., tf.newaxis]
        heatmap = tf.squeeze(heatmap)
        heatmap = tf.maximum(heatmap, 0) / (tf.math.reduce_max(heatmap) + 1e-8)
        heatmap = heatmap.numpy()
        
        # Apply colormap
        heatmap_uint8 = np.uint8(255 * heatmap)
        heatmap_colored = cv2.applyColorMap(
            cv2.resize(heatmap_uint8, (settings.IMAGE_SIZE, settings.IMAGE_SIZE)),
            cv2.COLORMAP_JET
        )
        
        superimposed = cv2.addWeighted(img_resized, 0.6, heatmap_colored, 0.4, 0)
        
        _, buffer = cv2.imencode('.png', superimposed)
        return buffer.tobytes()
        
    except Exception as e:
        print(f"Grad-CAM error: {e}")
        return generate_mock_gradcam(image_bytes)

def generate_mock_gradcam(image_bytes: bytes) -> bytes:
    """Generate a mock heatmap when model is not available."""
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    img_resized = cv2.resize(img, (settings.IMAGE_SIZE, settings.IMAGE_SIZE))
    
    # Create synthetic heatmap
    h, w = settings.IMAGE_SIZE, settings.IMAGE_SIZE
    heatmap = np.zeros((h, w), dtype=np.float32)
    cx, cy = w // 2, h // 2
    for y in range(h):
        for x in range(w):
            dist = np.sqrt((x - cx) ** 2 + (y - cy) ** 2)
            heatmap[y, x] = max(0, 1 - dist / (min(h, w) // 2))
    
    heatmap_uint8 = np.uint8(255 * heatmap)
    heatmap_colored = cv2.applyColorMap(heatmap_uint8, cv2.COLORMAP_JET)
    superimposed = cv2.addWeighted(img_resized, 0.6, heatmap_colored, 0.4, 0)
    
    _, buffer = cv2.imencode('.png', superimposed)
    return buffer.tobytes()

def predict(image_bytes: bytes) -> Dict:
    """Run prediction on MRI image."""
    global model
    
    preprocessed_array, preprocessed_bytes = preprocess_image(image_bytes)
    
    if model is not None:
        predictions = model.predict(preprocessed_array)[0]
        class_idx = int(np.argmax(predictions))
        confidence = float(predictions[class_idx])
        probabilities = {CLASS_NAMES[i]: float(predictions[i]) for i in range(len(CLASS_NAMES))}
    else:
        # Mock prediction for development (no model loaded)
        mock_probs = np.array([0.72, 0.18, 0.07, 0.03])
        class_idx = 0
        confidence = float(mock_probs[0])
        probabilities = {CLASS_NAMES[i]: float(mock_probs[i]) for i in range(len(CLASS_NAMES))}
    
    class_name = CLASS_NAMES[class_idx]
    gradcam_bytes = generate_gradcam(image_bytes, class_idx)
    
    return {
        "class_name": class_name,
        "confidence": confidence,
        "probabilities": probabilities,
        "recommendation": RECOMMENDATIONS[class_name],
        "severity_level": SEVERITY_LEVELS[class_name],
        "preprocessed_bytes": preprocessed_bytes,
        "gradcam_bytes": gradcam_bytes
    }

def image_to_base64(image_bytes: bytes) -> str:
    return base64.b64encode(image_bytes).decode('utf-8')
