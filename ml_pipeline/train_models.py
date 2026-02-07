"""
Machine Learning Pipeline for Telco Churn Prediction
Trains Logistic Regression, Random Forest, and XGBoost models
Uses Datasets 1-3 for training, keeps Dataset 4 separate
"""

import pandas as pd
import numpy as np
from pathlib import Path
import joblib
import json
from datetime import datetime

from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score, f1_score, roc_auc_score, 
    classification_report, confusion_matrix
)

try:
    from xgboost import XGBClassifier
    XGBOOST_AVAILABLE = True
except ImportError:
    XGBOOST_AVAILABLE = False
    print("⚠️ XGBoost not installed. Will skip XGBoost model.")

# Directories
BASE_DIR = Path(__file__).parent
DATASETS_DIR = BASE_DIR / "datasets" / "training"
MODELS_DIR = BASE_DIR / "models"
MODELS_DIR.mkdir(exist_ok=True)

def load_training_data():
    """Load and combine all training datasets"""
    dfs = []
    
    # Find all CSV files in the training directory
    csv_files = list(DATASETS_DIR.glob("*.csv"))
    
    if not csv_files:
        print(f"⚠️ No CSV files found in: {DATASETS_DIR}")
        # Try alternative naming patterns
        for i in range(1, 4):
            file_path = DATASETS_DIR / f"dataset{i}.csv"
            if file_path.exists():
                csv_files.append(file_path)
    
    for file_path in csv_files:
        try:
            df = pd.read_csv(file_path)
            dfs.append(df)
            print(f"✓ Loaded {file_path.name}: {len(df)} rows")
        except Exception as e:
            print(f"⚠️ Error loading {file_path.name}: {e}")
    
    if len(dfs) == 0:
        print("⚠️ No training data found!")
        return None
    
    # Combine all training datasets
    combined_df = pd.concat(dfs, ignore_index=True)
    print(f"\n📊 Combined training data: {len(combined_df)} rows")
    
    return combined_df


def preprocess_data(df):
    """Preprocess data for ML training"""
    print("\n🔧 Preprocessing data...")
    
    # Create a copy
    df = df.copy()
    
    # Handle TotalCharges (often has empty strings)
    if 'TotalCharges' in df.columns:
        df['TotalCharges'] = pd.to_numeric(df['TotalCharges'], errors='coerce')
        df['TotalCharges'].fillna(df['TotalCharges'].median(), inplace=True)
    
    # Drop customerID if exists (not a feature)
    if 'customerID' in df.columns:
        df = df.drop('customerID', axis=1)
    
    # Encode target variable
    if 'Churn' in df.columns:
        le_churn = LabelEncoder()
        df['Churn'] = le_churn.fit_transform(df['Churn'].astype(str))
        print(f"  ✓ Encoded Churn: {dict(zip(le_churn.classes_, le_churn.transform(le_churn.classes_)))}")
    
    # Encode categorical columns
    categorical_cols = df.select_dtypes(include=['object']).columns.tolist()
    label_encoders = {}
    
    for col in categorical_cols:
        le = LabelEncoder()
        df[col] = le.fit_transform(df[col].astype(str))
        label_encoders[col] = le
        print(f"  ✓ Encoded {col}: {len(le.classes_)} categories")
    
    # Handle missing values
    df.fillna(df.median(numeric_only=True), inplace=True)
    
    print(f"\n✓ Preprocessing complete. Shape: {df.shape}")
    
    return df, label_encoders

def split_features_target(df):
    """Split data into features and target"""
    if 'Churn' not in df.columns:
        raise ValueError("Target column 'Churn' not found in dataset")
    
    X = df.drop('Churn', axis=1)
    y = df['Churn']
    
    return X, y
#Model one 
def train_logistic_regression(X_train, X_test, y_train, y_test):
    """Train Logistic Regression model"""
    print("\n📈 Training Logistic Regression...")
    
    # Scale features for Logistic Regression
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    model = LogisticRegression(max_iter=1000, random_state=42)
    model.fit(X_train_scaled, y_train)
    
    # Predictions
    y_pred = model.predict(X_test_scaled)
    y_prob = model.predict_proba(X_test_scaled)[:, 1]
    
    # Metrics
    metrics = {
        'accuracy': accuracy_score(y_test, y_pred),
        'f1_score': f1_score(y_test, y_pred),
        'roc_auc': roc_auc_score(y_test, y_prob)
    }
    
    print(f"  Accuracy: {metrics['accuracy']:.4f}")
    print(f"  F1 Score: {metrics['f1_score']:.4f}")
    print(f"  ROC-AUC:  {metrics['roc_auc']:.4f}")
    
    # Save model with scaler
    model_data = {'model': model, 'scaler': scaler}
    joblib.dump(model_data, MODELS_DIR / 'logistic_regression.pkl')
    print(f"  ✓ Saved: logistic_regression.pkl")
    
    return metrics

def train_random_forest(X_train, X_test, y_train, y_test):
    """Train Random Forest model"""
    print("\n🌲 Training Random Forest...")
    
    model = RandomForestClassifier(
        n_estimators=100,
        max_depth=10,
        min_samples_split=5,
        random_state=42,
        n_jobs=-1
    )
    model.fit(X_train, y_train)
    
    # Predictions
    y_pred = model.predict(X_test)
    y_prob = model.predict_proba(X_test)[:, 1]
    
    # Metrics
    metrics = {
        'accuracy': accuracy_score(y_test, y_pred),
        'f1_score': f1_score(y_test, y_pred),
        'roc_auc': roc_auc_score(y_test, y_prob)
    }
    
    print(f"  Accuracy: {metrics['accuracy']:.4f}")
    print(f"  F1 Score: {metrics['f1_score']:.4f}")
    print(f"  ROC-AUC:  {metrics['roc_auc']:.4f}")
    
    # Feature importance
    feature_importance = pd.DataFrame({
        'feature': X_train.columns,
        'importance': model.feature_importances_
    }).sort_values('importance', ascending=False)
    
    print("\n  Top 5 Important Features:")
    for _, row in feature_importance.head(5).iterrows():
        print(f"    - {row['feature']}: {row['importance']:.4f}")
    
    # Save model
    joblib.dump(model, MODELS_DIR / 'random_forest.pkl')
    print(f"\n  ✓ Saved: random_forest.pkl")
    
    return metrics, feature_importance

def train_xgboost(X_train, X_test, y_train, y_test):
    """Train XGBoost model"""
    if not XGBOOST_AVAILABLE:
        return None
    
    print("\n🚀 Training XGBoost...")
    
    model = XGBClassifier(
        n_estimators=100,
        max_depth=6,
        learning_rate=0.1,
        random_state=42,
        use_label_encoder=False,
        eval_metric='logloss'
    )
    model.fit(X_train, y_train)
    
    # Predictions
    y_pred = model.predict(X_test)
    y_prob = model.predict_proba(X_test)[:, 1]
    
    # Metrics
    metrics = {
        'accuracy': accuracy_score(y_test, y_pred),
        'f1_score': f1_score(y_test, y_pred),
        'roc_auc': roc_auc_score(y_test, y_prob)
    }
    
    print(f"  Accuracy: {metrics['accuracy']:.4f}")
    print(f"  F1 Score: {metrics['f1_score']:.4f}")
    print(f"  ROC-AUC:  {metrics['roc_auc']:.4f}")
    
    # Save model
    joblib.dump(model, MODELS_DIR / 'xgboost_model.pkl')
    print(f"  ✓ Saved: xgboost_model.pkl")
    
    return metrics

def save_model_metadata(feature_names, label_encoders, all_metrics):
    """Save model metadata for backend integration"""
    metadata = {
        'feature_names': list(feature_names),
        'label_encoders': {col: list(le.classes_) for col, le in label_encoders.items()},
        'model_metrics': all_metrics,
        'trained_at': datetime.now().isoformat(),
        'models_available': ['logistic_regression', 'random_forest', 'xgboost']
    }
    
    with open(MODELS_DIR / 'model_metadata.json', 'w') as f:
        json.dump(metadata, f, indent=2)
    
    print(f"\n✓ Saved: model_metadata.json")

def main():
    print("\n" + "="*60)
    print("TELCO CHURN - ML MODEL TRAINING PIPELINE")
    print("="*60)
    
    # Load training data (Datasets 1-3)
    df = load_training_data()
    
    if df is None:
        print("\n⚠️ No training data found! Please add CSV files to the 'datasets' folder.")
        print("   Required: dataset1.csv, dataset2.csv, dataset3.csv")
        return
    
    # Preprocess data
    df_processed, label_encoders = preprocess_data(df)
    
    # Split features and target
    X, y = split_features_target(df_processed)
    
    # Train/test split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    print(f"\n📊 Train set: {len(X_train)} samples")
    print(f"📊 Test set: {len(X_test)} samples")
    print(f"📊 Features: {len(X.columns)}")
    
    # Train models
    all_metrics = {}
    
    lr_metrics = train_logistic_regression(X_train, X_test, y_train, y_test)
    all_metrics['logistic_regression'] = lr_metrics
    
    rf_metrics, feature_importance = train_random_forest(X_train, X_test, y_train, y_test)
    all_metrics['random_forest'] = rf_metrics
    
    xgb_metrics = train_xgboost(X_train, X_test, y_train, y_test)
    if xgb_metrics:
        all_metrics['xgboost'] = xgb_metrics
    
    # Save metadata
    save_model_metadata(X.columns, label_encoders, all_metrics)
    
    # Summary
    print("\n" + "="*60)
    print("📊 MODEL COMPARISON SUMMARY")
    print("="*60)
    print(f"\n{'Model':<25} {'Accuracy':<12} {'F1 Score':<12} {'ROC-AUC':<12}")
    print("-"*60)
    
    for model_name, metrics in all_metrics.items():
        print(f"{model_name:<25} {metrics['accuracy']:<12.4f} {metrics['f1_score']:<12.4f} {metrics['roc_auc']:<12.4f}")
    
    # Best model
    best_model = max(all_metrics.items(), key=lambda x: x[1]['roc_auc'])
    print(f"\n🏆 Best Model (by ROC-AUC): {best_model[0]}")
    
    print("\n" + "="*60)
    print("✅ TRAINING COMPLETE!")
    print(f"📁 Models saved to: {MODELS_DIR.absolute()}")
    print("="*60 + "\n")

if __name__ == "__main__":
    main()
