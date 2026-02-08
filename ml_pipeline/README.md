# ML Pipeline for Customer Churn Prediction

## Overview
This pipeline provides comprehensive data analysis, visualization, and ML model training for customer churn prediction using multiple datasets.

## 📁 Folder Structure
```
ml_pipeline/
├── datasets/                    # Organized datasets
│   ├── training/               # Training datasets
│   │   ├── dataset1_telco_churn.csv    # WA Telco Churn
│   │   ├── dataset2_telecom.csv         # Telecom Data
│   │   └── dataset3_ecommerce.csv       # E-commerce Behavior
│   ├── prediction/             # Prediction dataset
│   │   └── telco_churn_test.xlsx        # For MongoDB import
│   └── README.md
│
├── notebooks/                   # 📊 Jupyter Notebooks
│   └── customer_churn_analysis.ipynb    # Complete EDA notebook
│
├── models/                      # Trained ML models
│   ├── logistic_regression.pkl
│   ├── random_forest.pkl
│   └── xgboost_model.pkl
│
├── outputs/                     # Generated reports & visualizations
│   └── dataset_summary.csv
│
├── scripts/                     # Utility scripts
│   └── organize_datasets.py     # Dataset organization script
│
├── eda_analysis.py             # Automated EDA script
├── train_models.py             # Model training script
├── export_to_mongodb.py        # MongoDB data import
└── requirements.txt            # Python dependencies
```

## 📊 Datasets

### Training Datasets (For ML Model Training)

| Dataset | File | Rows | Description |
|---------|------|------|-------------|
| 1 | WA_Fn-UseC_-Telco-Customer-Churn.csv | 7,045 | Telco customer churn data with 21 features |
| 2 | telecome data.csv | 7,045 | Telecom customer data (similar format) |
| 3 | E-commerce Customer Behavior - Sheet1.csv | 350 | E-commerce customer behavior with satisfaction levels |

### Prediction Dataset (For MongoDB & Web App)

| Dataset | File | Description |
|---------|------|-------------|
| 4 | Telco_customer_churn.xlsx | Test data loaded into MongoDB for predictions |

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd ml_pipeline
pip install -r requirements.txt
```

### 2. Run Jupyter Notebook (Recommended for VSCode)
Open VSCode and run:
```
notebooks/customer_churn_analysis.ipynb
```

The notebook includes:
- ✅ Complete EDA for all 4 datasets
- 📊 Statistical summaries
- 📈 Visualizations (pie charts, bar charts, histograms, box plots, heatmaps)
- 🎯 Churn/Satisfaction analysis by features
- 🔗 Correlation analysis
- 📋 Key insights and recommendations

### 3. Run Automated EDA Script
```bash
python eda_analysis.py
```

### 4. Train ML Models
```bash
python train_models.py
```

### 5. Export to MongoDB
```bash
python export_to_mongodb.py
```

## 🔬 Analysis Highlights

### Telco Churn (Datasets 1 & 2)
- **Churn Rate**: ~26% of customers churned
- **Key Factors**: 
  - Month-to-month contracts → Higher churn
  - Short tenure → Higher churn risk
  - Electronic check payments → Higher churn
  - Fiber optic internet → Higher churn

### E-commerce (Dataset 3)
- **Satisfaction Levels**: Satisfied, Neutral, Unsatisfied
- **Key Patterns**:
  - Gold members → Highest average spend ($1400+)
  - Higher ratings → More satisfaction
  - Recent purchases → Satisfied customers

## 🤖 ML Models

| Model | Description | Output |
|-------|-------------|--------|
| Logistic Regression | Linear baseline model | logistic_regression.pkl |
| Random Forest | Ensemble decision tree | random_forest.pkl |
| XGBoost | Gradient boosting | xgboost_model.pkl |

## 📦 Requirements

```
pandas>=2.0.0
numpy>=1.24.0
openpyxl>=3.1.0
scikit-learn>=1.3.0
xgboost>=2.0.0
imbalanced-learn>=0.11.0
matplotlib>=3.7.0
seaborn>=0.12.0
plotly>=5.18.0
scipy>=1.11.0
jupyter>=1.0.0
ipykernel>=6.25.0
notebook>=7.0.0
pymongo>=4.6.0
joblib>=1.3.0
```

## 📝 Notes

- All visualizations are saved to the `outputs/` folder
- Trained models are saved to the `models/` folder
- The Jupyter notebook is designed for interactive analysis in VSCode
- The EDA scripts can also be run from command line for automated analysis
