# ML Pipeline - Telco Churn Prediction

This directory contains the Machine Learning pipeline for training and serving churn prediction models.

## 🚀 Quick Start

### Option 1: Run Startup Script (Windows)
```bash
# From the project root directory
start_ml.bat
```

### Option 2: Manual Setup
```bash
# Navigate to ml_pipeline directory
cd ml_pipeline

# Install Python dependencies
pip install -r requirements.txt

# Train the models
python train_models.py

# Start the ML API server
python ml_api.py
```

## 📁 Directory Structure

```
ml_pipeline/
├── datasets/
│   ├── training/           # Training datasets (Dataset 1, 2, 3)
│   └── prediction/         # Prediction dataset (Dataset 4 - in MongoDB)
├── models/                  # Trained model files (.pkl)
├── train_models.py          # Model training script
├── ml_api.py               # Flask API server
├── eda_analysis.py         # Exploratory Data Analysis
├── export_to_mongodb.py    # Export prediction data to MongoDB
└── requirements.txt        # Python dependencies
```

## 🤖 ML Models

| Model | Description | Typical Accuracy |
|-------|-------------|------------------|
| **Logistic Regression** | Linear classifier with feature scaling | ~80-85% |
| **Random Forest** | Ensemble of 100 decision trees | ~85-90% |
| **XGBoost** | Gradient boosting algorithm | ~88-92% |

## 🔌 API Endpoints

The ML API runs on `http://localhost:5001`

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Health check |
| `/predict` | POST | Make churn prediction |
| `/models/info` | GET | Get model information |

### Example Prediction Request
```json
POST /predict
{
  "customer": {
    "customerId": "1234-ABCD",
    "gender": "Male",
    "tenure": 12,
    "contract": "Month-to-month",
    "monthlyCharges": 75.50,
    "internetService": "Fiber optic",
    "techSupport": "No"
  }
}
```

### Example Response
```json
{
  "success": true,
  "data": {
    "churnProbability": 67.5,
    "riskLevel": "high",
    "modelPredictions": {
      "logistic_regression": { "probability": 62.3, "confidence": 82.5 },
      "random_forest": { "probability": 68.1, "confidence": 89.2 },
      "xgboost": { "probability": 71.4, "confidence": 91.8 }
    },
    "recommendations": [
      "Offer loyalty discount (15-20% off)",
      "Propose annual contract with 10% discount"
    ]
  }
}
```

## 🔗 Integration with Node.js Backend

The Node.js backend automatically connects to the ML API when available:

1. **ML API Running**: Uses real Python ML models via HTTP
2. **ML API Not Running**: Falls back to JavaScript simulation

Set the ML API URL in your `.env` file:
```
ML_API_URL=http://localhost:5001
```

## 📊 Training New Models

1. Add new training data to `datasets/training/`
2. Run `python train_models.py`
3. Models are saved to `models/` directory
4. Restart `ml_api.py` to load new models
