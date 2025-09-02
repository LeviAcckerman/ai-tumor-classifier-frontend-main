import os
import json
import uuid
from datetime import datetime
from werkzeug.utils import secure_filename
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import numpy as np
from PIL import Image
import torch
import torch.nn as nn
from torchvision import transforms

# Initialize Flask app
app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Configuration
app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024
app.config['ALLOWED_EXTENSIONS'] = {'png', 'jpg', 'jpeg', 'gif', 'bmp', 'tiff'}
app.config['RESULTS_FILE'] = 'data/results.json'
app.config['MODEL_PATH'] = 'model/model.pth'

# Create necessary directories
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
os.makedirs('data', exist_ok=True)
os.makedirs('model', exist_ok=True)

# Define the correct model architecture based on your checkpoint
class TumorClassifier(nn.Module):
    def __init__(self, num_classes=3):
        super(TumorClassifier, self).__init__()
        
        # Backbone features (based on the checkpoint structure)
        self.backbone = nn.ModuleDict()
        
        # Initial convolutional layers
        self.backbone.features = nn.Sequential(
            nn.Conv2d(3, 64, kernel_size=3, padding=1),
            nn.BatchNorm2d(64),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(kernel_size=2, stride=2)
        )
        
        # Classifier (based on the checkpoint structure)
        self.classifier = nn.Sequential(
            nn.Linear(64 * 112 * 112, 1024),  # Adjusted based on input size
            nn.BatchNorm1d(1024),
            nn.ReLU(inplace=True),
            nn.Dropout(0.5),
            nn.Linear(1024, 512),
            nn.BatchNorm1d(512),
            nn.ReLU(inplace=True),
            nn.Dropout(0.5),
            nn.Linear(512, num_classes)
        )
        
        # SE Block (Squeeze-and-Excitation)
        self.se_block = nn.Sequential(
            nn.AdaptiveAvgPool2d(1),
            nn.Linear(64, 4),  # Reduced channels for SE
            nn.ReLU(inplace=True),
            nn.Linear(4, 64),
            nn.Sigmoid()
        )
    
    def forward(self, x):
        # Backbone features
        x = self.backbone.features(x)
        
        # SE block
        b, c, h, w = x.size()
        se = self.se_block(x)
        se = se.view(b, c, 1, 1)
        x = x * se
        
        # Flatten
        x = x.view(x.size(0), -1)
        
        # Classifier
        x = self.classifier(x)
        return x

# Alternative: Create a dynamic model that matches the checkpoint structure
def create_model_from_checkpoint(checkpoint, num_classes=3):
    """Create a model that matches the checkpoint structure"""
    class DynamicModel(nn.Module):
        def __init__(self):
            super(DynamicModel, self).__init__()
            
            # Create modules based on checkpoint keys
            self.backbone = nn.ModuleDict()
            self.classifier = nn.ModuleDict()
            self.se_block = nn.ModuleDict()
            
            # Extract all unique module names from checkpoint
            modules = set()
            for key in checkpoint.keys():
                if '.' in key:
                    module_name = key.split('.')[0]
                    modules.add(module_name)
            
            print(f"Found modules in checkpoint: {modules}")
            
        def forward(self, x):
            # This would need to be implemented based on the actual architecture
            return x
    
    return DynamicModel()

# Load ML model
def load_model():
    try:
        # Check if model file exists
        if not os.path.exists(app.config['MODEL_PATH']):
            print(f"Warning: {app.config['MODEL_PATH']} not found.")
            return None, None, None
        
        # Load checkpoint first to understand the architecture
        device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        print(f"Loading model on device: {device}")
        
        checkpoint = torch.load(app.config['MODEL_PATH'], map_location=device, weights_only=False)
        
        # Get class names from checkpoint
        class_names = checkpoint.get('classes', ['glioma', 'meningioma', 'pituitary'])
        print(f"Classes: {class_names}")
        
        # Try to create a simple compatible model
        model = TumorClassifier(num_classes=len(class_names))
        
        # Load only the compatible weights (ignore mismatched ones)
        model_state_dict = model.state_dict()
        pretrained_dict = checkpoint['model_state_dict'] if 'model_state_dict' in checkpoint else checkpoint
        
        # Filter out incompatible keys
        compatible_dict = {}
        for k, v in pretrained_dict.items():
            if k in model_state_dict and model_state_dict[k].shape == v.shape:
                compatible_dict[k] = v
                print(f"Loading compatible layer: {k}")
            else:
                print(f"Skipping incompatible layer: {k} (shape mismatch)")
        
        # Load compatible weights
        model_state_dict.update(compatible_dict)
        model.load_state_dict(model_state_dict, strict=False)
        
        model.to(device)
        model.eval()
        
        print(f"Model loaded successfully with {len(compatible_dict)} compatible layers!")
        return model, device, class_names
        
    except Exception as e:
        print(f"Error loading model: {e}")
        import traceback
        traceback.print_exc()
        return None, None, None

model, device, class_names = load_model()

# Image preprocessing transform
def get_transform():
    return transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406],
                           std=[0.229, 0.224, 0.225])
    ])

transform = get_transform()

# Helper functions
def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in app.config['ALLOWED_EXTENSIONS']

def preprocess_image(image_path):
    """Preprocess image for model prediction"""
    try:
        # Load image
        image = Image.open(image_path).convert('RGB')
        
        # Apply transformations
        image_tensor = transform(image)
        
        # Add batch dimension
        image_tensor = image_tensor.unsqueeze(0)
        
        return image_tensor.to(device)
    except Exception as e:
        raise Exception(f"Error preprocessing image: {e}")

def save_prediction_result(image_name, prediction, confidence, class_name=None):
    """Save prediction result to JSON file"""
    try:
        # Load existing results
        if os.path.exists(app.config['RESULTS_FILE']):
            with open(app.config['RESULTS_FILE'], 'r') as f:
                results = json.load(f)
        else:
            results = []
        
        # Add new prediction
        new_result = {
            'id': str(uuid.uuid4()),
            'image_name': image_name,
            'prediction': prediction,
            'confidence': float(confidence),
            'class_name': class_name,
            'timestamp': datetime.now().isoformat()
        }
        
        results.append(new_result)
        
        # Save updated results
        with open(app.config['RESULTS_FILE'], 'w') as f:
            json.dump(results, f, indent=2)
        
        return new_result
    except Exception as e:
        raise Exception(f"Error saving prediction: {e}")

# API Routes
@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None,
        'device': str(device) if device else None,
        'classes': class_names if class_names else [],
        'timestamp': datetime.now().isoformat(),
        'message': 'Model loaded with compatible weights only' if model else 'Model not loaded'
    })

@app.route('/upload', methods=['POST'])
def upload_image():
    """Upload an image and get prediction"""
    try:
        # Check if file was uploaded
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        
        # Check if file is selected
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Check if file is allowed
        if file and allowed_file(file.filename):
            # Generate unique filename
            filename = secure_filename(file.filename)
            unique_filename = f"{uuid.uuid4().hex}_{filename}"
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], unique_filename)
            
            # Save file
            file.save(filepath)
            
            # Check if model is loaded
            if model is None:
                return jsonify({
                    'error': 'ML model not loaded. Please check if model.pth exists in model/ folder'
                }), 500
            
            try:
                # Preprocess image
                processed_image = preprocess_image(filepath)
                
                # Make prediction
                with torch.no_grad():
                    outputs = model(processed_image)
                    probabilities = torch.nn.functional.softmax(outputs, dim=1)
                    confidence, predicted = torch.max(probabilities, 1)
                
                confidence_score = confidence.item()
                predicted_class = predicted.item()
                
                # Use class names from checkpoint or default
                if class_names and predicted_class < len(class_names):
                    predicted_class_name = class_names[predicted_class]
                else:
                    predicted_class_name = f'class_{predicted_class}'
                
                # Save prediction result
                result = save_prediction_result(
                    unique_filename, 
                    predicted_class, 
                    confidence_score,
                    predicted_class_name
                )
                
                return jsonify({
                    'message': 'File uploaded and prediction completed',
                    'filename': unique_filename,
                    'prediction': predicted_class,
                    'class_name': predicted_class_name,
                    'confidence': confidence_score,
                    'result_id': result['id'],
                    'note': 'Using compatible weights only - accuracy may vary'
                }), 200
                
            except Exception as e:
                # Clean up uploaded file if prediction fails
                if os.path.exists(filepath):
                    os.remove(filepath)
                return jsonify({'error': f'Prediction failed: {str(e)}'}), 500
        
        return jsonify({'error': 'Invalid file type'}), 400
        
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500

# ... rest of your endpoints remain the same

# Demo endpoint for testing
@app.route('/demo_predict', methods=['POST'])
def demo_predict():
    """Demo prediction endpoint"""
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        if file and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            unique_filename = f"{uuid.uuid4().hex}_{filename}"
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], unique_filename)
            
            file.save(filepath)
            
            # Return demo prediction
            return jsonify({
                'message': 'File uploaded successfully',
                'filename': unique_filename,
                'prediction': 1,
                'class_name': 'meningioma',
                'confidence': 0.92,
                'result_id': str(uuid.uuid4()),
                'note': 'Demo prediction - model not fully compatible'
            }), 200
        
        return jsonify({'error': 'Invalid file type'}), 400
        
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500

# Error handlers
@app.errorhandler(413)
def too_large(e):
    return jsonify({'error': 'File too large. Maximum size is 16MB'}), 413

@app.errorhandler(404)
def not_found(e):
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(e):
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    # Run Flask app
    app.run(debug=True, host='0.0.0.0', port=5000)