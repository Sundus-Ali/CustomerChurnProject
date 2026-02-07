# Telco Churn Management & Prediction System

A full-stack MERN application for predicting and managing customer churn in telecommunications companies. Uses real datasets with machine learning models trained on historical data.

## 🎯 System Overview

- **Datasets 1-3**: Used for training ML models (Logistic Regression, Random Forest, XGBoost)
- **Dataset 4**: Loaded into MongoDB for the web application to display and analyze
- **No dummy data**: All data comes from your CSV files

## 📁 Project Structure

```
CustomerProject/
├── WA_Fn-UseC_-Telco-Customer-Churn.csv    # Training Dataset 1
├── telecome data.csv                        # Training Dataset 2
├── E-commerce Customer Behavior - Sheet1.csv # Training Dataset 3
├── Telco_customer_churn.xlsx                # Prediction Dataset (MongoDB)
│
├── ml_pipeline/              # Python ML pipeline
│   ├── datasets/            # Organized datasets
│   │   ├── training/        # Training data copies
│   │   │   ├── dataset1_telco_churn.csv
│   │   │   ├── dataset2_telecom.csv
│   │   │   └── dataset3_ecommerce.csv
│   │   └── prediction/      # Prediction data
│   │       └── telco_churn_test.xlsx
│   ├── notebooks/           # Jupyter Notebooks
│   │   └── customer_churn_analysis.ipynb  # 📊 Complete EDA
│   ├── models/              # Trained models (.pkl files)
│   ├── outputs/             # EDA visualizations & reports
│   ├── eda_analysis.py      # Automated EDA script
│   ├── train_models.py      # Model training script
│   ├── export_to_mongodb.py # MongoDB data import
│   └── requirements.txt     # Python dependencies
│
├── backend/                  # Node.js + Express API
│   ├── config/db.js         # MongoDB connection
│   ├── models/              # Mongoose schemas
│   ├── controllers/         # Business logic
│   ├── routes/              # API endpoints
│   ├── middleware/          # Auth & error handling
│   ├── seeder.js            # CSV to MongoDB importer
│   └── server.js            # Entry point
│
├── frontend/                 # React.js application
│   ├── src/
│   │   ├── pages/           # Page components
│   │   ├── components/      # Reusable components
│   │   ├── services/        # API services
│   │   └── context/         # Auth context
│   └── index.html           # Entry point
│
└── README.md
```

## 🚀 Quick Start

### Step 1: Your Datasets (Already Uploaded!)

Your datasets are already in place:
- **Training Datasets:**
  - `WA_Fn-UseC_-Telco-Customer-Churn.csv` - Telco churn data (7045 customers)
  - `telecome data.csv` - Telecom data (7045 customers)
  - `E-commerce Customer Behavior - Sheet1.csv` - E-commerce data (350 customers)
- **Prediction Dataset:**
  - `Telco_customer_churn.xlsx` - For MongoDB and predictions

### Step 2: Run Jupyter Notebook Analysis (VSCode)

```bash
cd ml_pipeline

# Install Python dependencies
pip install -r requirements.txt

# Open VSCode and run the Jupyter notebook
# File: ml_pipeline/notebooks/customer_churn_analysis.ipynb
```

The notebook includes:
- 📊 Complete EDA for all 4 datasets
- 📈 Visualizations (pie charts, bar charts, histograms, box plots)
- 🎯 Churn analysis by features
- 🔗 Correlation analysis
- 📋 Dataset comparisons

### Step 3: Run ML Pipeline (Optional)

```bash
cd ml_pipeline

# Run EDA analysis script
python eda_analysis.py

# Train models (uses Training Datasets 1-3)
python train_models.py

# Export Prediction Dataset to MongoDB
python export_to_mongodb.py
```

### Step 4: Start Backend

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
# Edit .env with your MongoDB URI

# Import Telco_customer_churn.xlsx to MongoDB
npm run seed

# Start server
npm run dev
```

### Step 5: Start Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

## 📊 Expected CSV Format

Your CSV files should contain these columns:

| Column | Type | Example |
|--------|------|---------|
| customerID | String | 7590-VHVEG |
| gender | String | Male/Female |
| SeniorCitizen | Integer | 0/1 |
| Partner | String | Yes/No |
| Dependents | String | Yes/No |
| tenure | Integer | 12 |
| PhoneService | String | Yes/No |
| MultipleLines | String | Yes/No/No phone service |
| InternetService | String | DSL/Fiber optic/No |
| OnlineSecurity | String | Yes/No/No internet service |
| OnlineBackup | String | Yes/No/No internet service |
| DeviceProtection | String | Yes/No/No internet service |
| TechSupport | String | Yes/No/No internet service |
| StreamingTV | String | Yes/No/No internet service |
| StreamingMovies | String | Yes/No/No internet service |
| Contract | String | Month-to-month/One year/Two year |
| PaperlessBilling | String | Yes/No |
| PaymentMethod | String | Electronic check/Mailed check/Bank transfer/Credit card |
| MonthlyCharges | Float | 29.85 |
| TotalCharges | Float | 358.20 |
| Churn | String | Yes/No |

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |

### Customers (Dataset 4)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/customers` | List customers (with pagination, search, filters) |
| GET | `/api/customers/:id` | Get single customer |
| POST | `/api/customers` | Create customer (Admin) |
| PUT | `/api/customers/:id` | Update customer (Admin) |
| DELETE | `/api/customers/:id` | Delete customer (Admin) |
| GET | `/api/customers/stats` | Get customer statistics |
| GET | `/api/customers/risk-distribution` | Get risk level distribution |

### Churn Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/churn/analytics` | Get dashboard KPIs |
| GET | `/api/churn/by-contract` | Churn by contract type |
| GET | `/api/churn/by-internet` | Churn by internet service |
| GET | `/api/churn/retention-split` | Retention vs churn split |
| GET | `/api/churn/high-risk-segments` | High-risk customer segments |
| GET | `/api/churn/trends` | Retention trends by tenure |
| GET | `/api/churn/high-risk` | List high-risk customers |
| POST | `/api/churn/predict` | Predict churn for a customer |

## 🤖 ML Models

Three models are trained using Datasets 1-3:

1. **Logistic Regression** - Baseline linear model
2. **Random Forest** - Ensemble of decision trees
3. **XGBoost** - Gradient boosting model

Models are evaluated using:
- Accuracy
- F1 Score
- ROC-AUC

Trained models are saved as `.pkl` files in `ml_pipeline/models/`

## 📱 Frontend Pages

| Page | Route | Description |
|------|-------|-------------|
| Login | `/login` | User authentication |
| Dashboard | `/dashboard` | KPIs, high-risk customers, trends |
| Customers | `/customers` | Customer table with CRUD |
| Analytics | `/analytics` | Charts and segment analysis |
| Predictions | `/predictions` | AI churn prediction tool |
| Settings | `/settings` | User preferences |
| Support | `/support` | Help center |

## 🔐 Default Credentials

After running `npm run seed`:

- **Email**: admin@telco.com
- **Password**: admin123

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Tailwind CSS, Recharts |
| Backend | Node.js, Express 4 |
| Database | MongoDB, Mongoose |
| ML | Python, Scikit-learn, XGBoost |
| Auth | JWT, bcrypt |

## 📋 Complete Workflow

```
┌─────────────────────────────────────────────────────────────────┐
│  STEP 1: Add CSV Files to ml_pipeline/datasets/                 │
│  ├── dataset1.csv (training)                                    │
│  ├── dataset2.csv (training)                                    │
│  ├── dataset3.csv (training)                                    │
│  └── dataset4.csv (test/display)                                │
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│  STEP 2: Run Python ML Pipeline                                 │
│  ├── python eda_analysis.py      # Generate visualizations      │
│  ├── python train_models.py      # Train 3 ML models            │
│  └── python export_to_mongodb.py # (Optional) Export via Python │
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│  STEP 3: Import Dataset 4 to MongoDB                            │
│  └── npm run seed                # Uses backend/seeder.js       │
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│  STEP 4: Start Application                                      │
│  ├── Backend: cd backend && npm run dev                         │
│  └── Frontend: cd frontend && npm run dev                       │
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│  STEP 5: Use the Application                                    │
│  ├── Login with admin@telco.com / admin123                      │
│  ├── View Dashboard with real KPIs from Dataset 4               │
│  ├── Browse Customers table                                     │
│  ├── Explore Analytics charts                                   │
│  └── Run Churn Predictions                                      │
└─────────────────────────────────────────────────────────────────┘
```

## 🎓 System Overview (For Presentation)

### 📌 What is This System?

This is a **full-stack web application** that helps telecommunications companies **predict and manage customer churn** (customers who might leave the service). It uses **Machine Learning** to identify high-risk customers before they cancel.

---

### 🏗️ System Architecture (3 Main Parts)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        CUSTOMER CHURN SYSTEM                            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   ┌───────────────┐    ┌───────────────┐    ┌───────────────┐          │
│   │  🐍 PYTHON    │    │  🟢 NODE.JS   │    │  ⚛️ REACT     │          │
│   │  ML PIPELINE  │    │   BACKEND     │    │  FRONTEND     │          │
│   │               │    │               │    │               │          │
│   │ • Train Models│───▶│ • REST API    │◀───│ • Dashboard   │          │
│   │ • Analyze Data│    │ • Auth/JWT    │    │ • Charts      │          │
│   │ • Predictions │    │ • CRUD Ops    │    │ • Tables      │          │
│   └───────┬───────┘    └───────┬───────┘    └───────────────┘          │
│           │                    │                                        │
│           ▼                    ▼                                        │
│   ┌───────────────┐    ┌───────────────┐                               │
│   │  📁 .pkl      │    │  🍃 MongoDB   │                               │
│   │  ML Models    │    │   Database    │                               │
│   └───────────────┘    └───────────────┘                               │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

### 🔹 Part 1: Machine Learning Pipeline (Python)

**Purpose:** Train models to predict customer churn

| Component | Description |
|-----------|-------------|
| **Datasets** | 3 CSV files with historical customer data (~14,000+ records) |
| **EDA Analysis** | Exploratory data analysis with charts and statistics |
| **Model Training** | Trains 3 different ML algorithms |
| **Output** | Saved `.pkl` model files ready for predictions |

#### 🤖 Three ML Models:
1. **Logistic Regression** - Simple, interpretable baseline model
2. **Random Forest** - Ensemble of 100 decision trees
3. **XGBoost** - Advanced gradient boosting (best accuracy)

#### 📊 How Training Works:
```
CSV Data → Clean & Preprocess → Train/Test Split (80/20) → Train 3 Models → Evaluate → Save .pkl
```

#### 🔧 Preprocessing Steps:
- Convert TotalCharges to numeric values
- Handle missing values with median imputation
- Encode categorical variables (Yes/No → 1/0)
- Remove non-predictive columns (customerID)

#### 📏 Evaluation Metrics:
| Metric | What it Measures |
|--------|------------------|
| **Accuracy** | % of correct predictions overall |
| **F1 Score** | Balance between precision and recall |
| **ROC-AUC** | How well model distinguishes churn/no-churn |

---

### 🔹 Part 2: Backend API (Node.js + Express)

**Purpose:** Business logic, authentication, and API endpoints

| Component | Description |
|-----------|-------------|
| **Authentication** | JWT-based login/register with role-based access |
| **Customer API** | CRUD operations (Create, Read, Update, Delete) |
| **Analytics API** | Dashboard statistics and churn metrics |
| **Prediction API** | Uses trained ML models to predict churn risk |

#### 📁 Backend Structure:
```
backend/
├── models/          # MongoDB schemas (User, Customer)
├── controllers/     # Business logic
├── routes/          # API endpoints
├── middleware/      # Auth & error handling
├── config/          # Database connection
└── server.js        # Entry point
```

---

### 🔹 Part 3: Frontend (React + Tailwind CSS)

**Purpose:** User interface for interaction

| Page | Description |
|------|-------------|
| **Dashboard** | KPIs, high-risk customers, trends charts |
| **Customers** | Table with search, filter, pagination |
| **Analytics** | Charts showing churn by contract, internet, etc. |
| **Predictions** | AI prediction tool for individual customers |

---

### 🔄 Complete System Workflow

```
┌──────────────────────────────────────────────────────────────────────────┐
│                         COMPLETE WORKFLOW                                 │
└──────────────────────────────────────────────────────────────────────────┘

STEP 1: DATA PREPARATION
════════════════════════
   📁 CSV Files (3 datasets) ───▶ 🐍 Python cleans & combines data

STEP 2: MODEL TRAINING  
════════════════════════
   🐍 Train 3 ML Models ───▶ 💾 Save as .pkl files
   
STEP 3: DATABASE SETUP
════════════════════════
   📁 Dataset 4 (Excel) ───▶ 🍃 Import to MongoDB (7000+ customers)

STEP 4: APPLICATION RUNNING
═══════════════════════════
   ⚛️ React Frontend ◀───▶ 🟢 Node.js API ◀───▶ 🍃 MongoDB
                                     │
                                     ▼
                              📁 ML Models (.pkl)

STEP 5: USER INTERACTION
════════════════════════
   👤 Admin logs in ───▶ Views Dashboard ───▶ Sees high-risk customers
                                           ───▶ Runs predictions
                                           ───▶ Takes action to retain customers
```

---

### 📈 Key Features

1. **Real Data** - Uses actual telecom customer datasets, no dummy data
2. **3 ML Models** - Compared and selected best performer (by ROC-AUC)
3. **Full-Stack MERN** - Complete application (MongoDB, Express, React, Node.js)
4. **Role-Based Access** - Admin vs regular user permissions
5. **Interactive Dashboard** - Real-time analytics and visualizations
6. **Churn Prediction** - AI-powered risk assessment for each customer

---

### 💼 Business Value

> *"This system helps telecom companies **identify customers likely to leave** so they can take **proactive retention actions** like offering discounts or improved services, ultimately **reducing revenue loss**."*

---

## 📝 License

MIT License
