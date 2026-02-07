"""
ML Prediction API - Flask Server
Serves trained ML models for the Churn Prediction System
Connects Python ML models to Node.js backend
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import numpy as np
from pathlib import Path
import json
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for Node.js backend

# Directories
MODELS_DIR = Path(__file__).parent / "models"

# Global model storage
models = {}
metadata = {}
scaler = None

def load_models():
    """Load all trained models on startup"""
    global models, metadata, scaler
    
    print("🔄 Loading ML models...")
    
    # Load Logistic Regression (with scaler)
    lr_path = MODELS_DIR / 'logistic_regression.pkl'
    if lr_path.exists():
        lr_data = joblib.load(lr_path)
        models['logistic_regression'] = lr_data['model']
        scaler = lr_data['scaler']
        print("  ✓ Logistic Regression loaded")
    
    # Load Random Forest
    rf_path = MODELS_DIR / 'random_forest.pkl'
    if rf_path.exists():
        models['random_forest'] = joblib.load(rf_path)
        print("  ✓ Random Forest loaded")
    
    # Load XGBoost
    xgb_path = MODELS_DIR / 'xgboost_model.pkl'
    if xgb_path.exists():
        models['xgboost'] = joblib.load(xgb_path)
        print("  ✓ XGBoost loaded")
    
    # Load metadata
    meta_path = MODELS_DIR / 'model_metadata.json'
    if meta_path.exists():
        with open(meta_path, 'r') as f:
            metadata = json.load(f)
        print("  ✓ Metadata loaded")
    
    print(f"📊 Models loaded: {list(models.keys())}")

def preprocess_customer(customer_data, feature_names):
    """Preprocess customer data for prediction"""
    # Create feature mapping
    feature_map = {
        'gender': customer_data.get('gender', 'Male'),
        'SeniorCitizen': 1 if customer_data.get('seniorCitizen') == 'Yes' or customer_data.get('seniorCitizen') == 1 else 0,
        'Partner': customer_data.get('partner', 'No'),
        'Dependents': customer_data.get('dependents', 'No'),
        'tenure': customer_data.get('tenure', 0),
        'PhoneService': customer_data.get('phoneService', 'No'),
        'MultipleLines': customer_data.get('multipleLines', 'No'),
        'InternetService': customer_data.get('internetService', 'No'),
        'OnlineSecurity': customer_data.get('onlineSecurity', 'No'),
        'OnlineBackup': customer_data.get('onlineBackup', 'No'),
        'DeviceProtection': customer_data.get('deviceProtection', 'No'),
        'TechSupport': customer_data.get('techSupport', 'No'),
        'StreamingTV': customer_data.get('streamingTV', 'No'),
        'StreamingMovies': customer_data.get('streamingMovies', 'No'),
        'Contract': customer_data.get('contract', 'Month-to-month'),
        'PaperlessBilling': customer_data.get('paperlessBilling', 'No'),
        'PaymentMethod': customer_data.get('paymentMethod', 'Electronic check'),
        'MonthlyCharges': customer_data.get('monthlyCharges', 0),
        'TotalCharges': customer_data.get('totalCharges', 0)
    }
    
    # Encode categorical variables using metadata
    label_encoders = metadata.get('label_encoders', {})
    
    encoded_features = {}
    for feature in feature_names:
        if feature in feature_map:
            value = feature_map[feature]
            # Check if it needs encoding
            if feature in label_encoders:
                classes = label_encoders[feature]
                if str(value) in classes:
                    encoded_features[feature] = classes.index(str(value))
                else:
                    encoded_features[feature] = 0  # Default
            else:
                encoded_features[feature] = value
        else:
            encoded_features[feature] = 0
    
    # Create DataFrame
    df = pd.DataFrame([encoded_features])
    return df[feature_names]  # Ensure correct order

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'models_loaded': list(models.keys()),
        'model_count': len(models)
    })

@app.route('/predict', methods=['POST'])
def predict():
    """Make prediction using all 3 models"""
    try:
        data = request.json
        customer_data = data.get('customer', data)
        
        if not models:
            return jsonify({
                'success': False,
                'error': 'No models loaded. Please train models first.'
            }), 500
        
        # Get feature names from metadata
        feature_names = metadata.get('feature_names', [])
        if not feature_names:
            return jsonify({
                'success': False,
                'error': 'Model metadata not found'
            }), 500
        
        # Preprocess customer data
        X = preprocess_customer(customer_data, feature_names)
        
        predictions = {}
        
        # Logistic Regression
        if 'logistic_regression' in models and scaler is not None:
            X_scaled = scaler.transform(X)
            prob = models['logistic_regression'].predict_proba(X_scaled)[0][1]
            predictions['logistic_regression'] = {
                'probability': round(prob * 100, 1),
                'prediction': 'Yes' if prob > 0.5 else 'No',
                'confidence': round(metadata.get('model_metrics', {}).get('logistic_regression', {}).get('accuracy', 0.87) * 100, 1),
                'riskLevel': get_risk_level(prob * 100)
            }
        
        # Random Forest
        if 'random_forest' in models:
            prob = models['random_forest'].predict_proba(X)[0][1]
            
            # Feature importance
            importance = dict(zip(feature_names, models['random_forest'].feature_importances_))
            top_features = sorted(importance.items(), key=lambda x: x[1], reverse=True)[:5]
            
            predictions['random_forest'] = {
                'probability': round(prob * 100, 1),
                'prediction': 'Yes' if prob > 0.5 else 'No',
                'confidence': round(metadata.get('model_metrics', {}).get('random_forest', {}).get('accuracy', 0.91) * 100, 1),
                'riskLevel': get_risk_level(prob * 100),
                'featureImportance': {k: round(v, 4) for k, v in top_features}
            }
        
        # XGBoost
        if 'xgboost' in models:
            prob = models['xgboost'].predict_proba(X)[0][1]
            predictions['xgboost'] = {
                'probability': round(prob * 100, 1),
                'prediction': 'Yes' if prob > 0.5 else 'No',
                'confidence': round(metadata.get('model_metrics', {}).get('xgboost', {}).get('accuracy', 0.94) * 100, 1),
                'riskLevel': get_risk_level(prob * 100)
            }
        
        # Calculate ensemble (weighted average)
        if predictions:
            weights = {'logistic_regression': 0.25, 'random_forest': 0.35, 'xgboost': 0.40}
            ensemble_prob = 0
            total_weight = 0
            
            for model_name, pred in predictions.items():
                if model_name in weights:
                    ensemble_prob += pred['probability'] * weights[model_name]
                    total_weight += weights[model_name]
            
            if total_weight > 0:
                ensemble_prob = ensemble_prob / total_weight * total_weight
        else:
            ensemble_prob = 0
        
        # Determine best model
        best_model = max(predictions.items(), key=lambda x: metadata.get('model_metrics', {}).get(x[0], {}).get('roc_auc', 0))
        
        # Generate recommendations
        recommendations = generate_recommendations(customer_data, ensemble_prob)
        
        # Generate key drivers
        key_drivers = generate_key_drivers(customer_data, predictions)
        
        return jsonify({
            'success': True,
            'data': {
                'customerId': customer_data.get('customerId', 'Unknown'),
                'churnProbability': round(ensemble_prob, 1),
                'riskLevel': get_risk_level(ensemble_prob),
                'modelPredictions': predictions,
                'bestModel': {
                    'name': best_model[0].replace('_', ' ').title(),
                    'accuracy': f"{best_model[1]['confidence']}%",
                    'prediction': best_model[1]['probability']
                },
                'keyDrivers': key_drivers,
                'recommendations': recommendations
            }
        })
        
    except Exception as e:
        print(f"Prediction error: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

def get_risk_level(probability):
    """Determine risk level from probability"""
    if probability >= 70:
        return 'critical'
    elif probability >= 50:
        return 'high'
    elif probability >= 30:
        return 'medium'
    return 'low'

def generate_recommendations(customer, probability):
    """Generate recommendations based on customer data"""
    recommendations = []
    
    if probability >= 50:
        recommendations.append('Offer loyalty discount (15-20% off for 6 months)')
        recommendations.append('Schedule a customer success call immediately')
    
    if customer.get('contract') == 'Month-to-month':
        recommendations.append('Propose annual contract with 10% discount')
    
    if customer.get('techSupport') == 'No' and customer.get('internetService') != 'No':
        recommendations.append('Offer free tech support trial (3 months)')
    
    if customer.get('monthlyCharges', 0) > 70:
        recommendations.append('Review service bundle for cost optimization')
    
    if customer.get('tenure', 0) < 6:
        recommendations.append('Enroll in new customer onboarding program')
    
    return recommendations[:4]

def generate_key_drivers(customer, predictions):
    """Generate key drivers from model analysis"""
    drivers = []
    
    if customer.get('contract') == 'Month-to-month':
        drivers.append({
            'factor': 'Month-to-month Contract',
            'impact': 'high',
            'description': 'Short-term contracts have higher churn rates'
        })
    
    tenure = customer.get('tenure', 0)
    if tenure < 12:
        drivers.append({
            'factor': 'Low Tenure',
            'impact': 'high',
            'description': f'{tenure} months - new customers are at higher risk'
        })
    
    charges = customer.get('monthlyCharges', 0)
    if charges > 70:
        drivers.append({
            'factor': 'High Monthly Charges',
            'impact': 'medium',
            'description': f'${charges}/month may cause price sensitivity'
        })
    
    if customer.get('internetService') == 'Fiber optic':
        drivers.append({
            'factor': 'Fiber Optic Service',
            'impact': 'medium',
            'description': 'Fiber customers show slightly higher churn'
        })
    
    return drivers[:4]

@app.route('/models/info', methods=['GET'])
def models_info():
    """Get information about loaded models"""
    return jsonify({
        'success': True,
        'data': {
            'models': list(models.keys()),
            'metrics': metadata.get('model_metrics', {}),
            'features': metadata.get('feature_names', []),
            'trainedAt': metadata.get('trained_at', 'Unknown')
        }
    })

if __name__ == '__main__':
    # Load models on startup
    load_models()
    
    # Run Flask server
    port = int(os.environ.get('ML_PORT', 5001))
    print(f"\n🚀 ML Prediction API running on http://localhost:{port}")
    print("   Endpoints:")
    print("   - GET  /health       - Health check")
    print("   - POST /predict      - Make prediction")
    print("   - GET  /models/info  - Model information\n")
    
    app.run(host='0.0.0.0', port=port, debug=True)
