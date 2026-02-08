"""
Dataset Organization Script
============================
This script copies the original datasets to the organized folder structure.

Training Datasets:
- WA_Fn-UseC_-Telco-Customer-Churn.csv -> datasets/training/dataset1_telco_churn.csv
- telecome data.csv -> datasets/training/dataset2_telecom.csv
- E-commerce Customer Behavior - Sheet1.csv -> datasets/training/dataset3_ecommerce.csv

Prediction Dataset:
- Telco_customer_churn.xlsx -> datasets/prediction/telco_churn_test.xlsx
"""

import os
import shutil

# Paths
PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ML_PIPELINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Source files (in project root)
SOURCE_FILES = {
    'training': [
        ('WA_Fn-UseC_-Telco-Customer-Churn.csv', 'dataset1_telco_churn.csv'),
        ('telecome data.csv', 'dataset2_telecom.csv'),
        ('E-commerce Customer Behavior - Sheet1.csv', 'dataset3_ecommerce.csv'),
    ],
    'prediction': [
        ('Telco_customer_churn.xlsx', 'telco_churn_test.xlsx'),
    ]
}

# Create directories
os.makedirs(os.path.join(ML_PIPELINE, 'datasets', 'training'), exist_ok=True)
os.makedirs(os.path.join(ML_PIPELINE, 'datasets', 'prediction'), exist_ok=True)

def organize_datasets():
    """Copy datasets to organized folder structure."""
    print("=" * 60)
    print("📂 Dataset Organization Script")
    print("=" * 60)
    
    # Copy training datasets
    print("\n📊 Training Datasets:")
    for source_name, dest_name in SOURCE_FILES['training']:
        source_path = os.path.join(PROJECT_ROOT, source_name)
        dest_path = os.path.join(ML_PIPELINE, 'datasets', 'training', dest_name)
        
        if os.path.exists(source_path):
            shutil.copy2(source_path, dest_path)
            print(f"  ✅ {source_name} -> {dest_name}")
        else:
            print(f"  ⚠️  {source_name} not found!")
    
    # Copy prediction dataset
    print("\n🎯 Prediction Dataset:")
    for source_name, dest_name in SOURCE_FILES['prediction']:
        source_path = os.path.join(PROJECT_ROOT, source_name)
        dest_path = os.path.join(ML_PIPELINE, 'datasets', 'prediction', dest_name)
        
        if os.path.exists(source_path):
            shutil.copy2(source_path, dest_path)
            print(f"  ✅ {source_name} -> {dest_name}")
        else:
            print(f"  ⚠️  {source_name} not found!")
    
    print("\n" + "=" * 60)
    print("✅ Dataset organization complete!")
    print("=" * 60)

if __name__ == "__main__":
    organize_datasets()
