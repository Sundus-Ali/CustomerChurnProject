"""
Export telco_churn_test.xlsx to MongoDB
This script imports the prediction dataset into MongoDB for the MERN application

NOTE: The preferred method is to use `npm run seed` from the backend folder.
      This Python script is provided as an alternative option.
"""

import pandas as pd
import numpy as np
from pathlib import Path
from pymongo import MongoClient
from dotenv import load_dotenv
import os

# Load environment variables
load_dotenv(Path(__file__).parent.parent / 'backend' / '.env')

# Dataset path - using telco_churn_test.xlsx from prediction folder
PROJECT_ROOT = Path(__file__).parent.parent
XLSX_PATH = PROJECT_ROOT / "ml_pipeline" / "datasets" / "prediction" / "telco_churn_test.xlsx"

MONGODB_URI = os.getenv('MONGODB_URI', 'mongodb://localhost:27017/telco_churn_db')

def connect_mongodb():
    """Connect to MongoDB"""
    try:
        client = MongoClient(MONGODB_URI)
        db = client.get_database()
        print(f"✓ Connected to MongoDB: {db.name}")
        return db
    except Exception as e:
        print(f"✗ MongoDB connection failed: {e}")
        return None

def load_dataset():
    """Load dataset from telco_churn_test.xlsx"""
    
    if XLSX_PATH.exists():
        print(f"📂 Found telco_churn_test.xlsx")
        df = pd.read_excel(XLSX_PATH)
        print(f"✓ Loaded telco_churn_test.xlsx: {len(df)} rows, {len(df.columns)} columns")
        return df, "telco_churn_test.xlsx"
    
    print(f"✗ Dataset file not found!")
    print(f"   Expected: {XLSX_PATH}")
    return None, None

def calculate_risk_level(row):
    """Calculate churn risk level based on customer attributes"""
    risk_score = 0
    
    # High risk factors (using correct column names from telco_churn_test.xlsx)
    if row.get('Contract') == 'Month-to-month':
        risk_score += 30
    if row.get('Tenure Months', 0) < 12:
        risk_score += 20
    if float(row.get('Monthly Charges', 0)) > 70:
        risk_score += 15
    if row.get('Internet Service') == 'Fiber optic':
        risk_score += 10
    if row.get('Tech Support') == 'No':
        risk_score += 10
    if row.get('Online Security') == 'No':
        risk_score += 10
    if row.get('Paperless Billing') == 'Yes':
        risk_score += 5
    
    # Determine risk level
    if risk_score >= 60:
        return 'critical'
    elif risk_score >= 40:
        return 'high'
    elif risk_score >= 20:
        return 'medium'
    else:
        return 'low'

def prepare_customer_data(df):
    """Prepare customer data for MongoDB insertion (using telco_churn_test.xlsx column names)"""
    customers = []
    
    for idx, row in df.iterrows():
        churn_label = row.get('Churn Label', 'No')
        
        # Create customer document with all fields from telco_churn_test.xlsx
        customer = {
            'customerId': row.get('CustomerID', f'CUST-{idx+1:05d}'),
            'gender': row.get('Gender', 'Unknown'),
            'seniorCitizen': row.get('Senior Citizen') == 'Yes',
            'partner': row.get('Partner', 'No'),
            'dependents': row.get('Dependents', 'No'),
            'tenure': int(row.get('Tenure Months', 0)),
            
            # Phone services
            'phoneService': row.get('Phone Service', 'No'),
            'multipleLines': row.get('Multiple Lines', 'No'),
            
            # Internet services
            'internetService': row.get('Internet Service', 'No'),
            'onlineSecurity': row.get('Online Security', 'No'),
            'onlineBackup': row.get('Online Backup', 'No'),
            'deviceProtection': row.get('Device Protection', 'No'),
            'techSupport': row.get('Tech Support', 'No'),
            'streamingTV': row.get('Streaming TV', 'No'),
            'streamingMovies': row.get('Streaming Movies', 'No'),
            
            # Billing
            'contract': row.get('Contract', 'Month-to-month'),
            'paperlessBilling': row.get('Paperless Billing', 'No'),
            'paymentMethod': row.get('Payment Method', 'Unknown'),
            'monthlyCharges': float(row.get('Monthly Charges', 0)),
            'totalCharges': float(row.get('Total Charges', 0)) if pd.notna(row.get('Total Charges')) else 0,
            
            # Churn status
            'churn': churn_label,
            'churnStatus': 'churned' if churn_label == 'Yes' else 'active',
            'churnRisk': calculate_risk_level(row),
            
            # Churn analytics
            'churnScore': int(row.get('Churn Score', 0)),
            'churnValue': int(row.get('Churn Value', 0)),
            'churnReason': row.get('Churn Reason', ''),
            'cltv': int(row.get('CLTV', 0)),
            
            # Location data
            'country': row.get('Country', 'United States'),
            'state': row.get('State', ''),
            'city': row.get('City', ''),
            'zipCode': int(row.get('Zip Code', 0)),
            'latitude': float(row.get('Latitude', 0)),
            'longitude': float(row.get('Longitude', 0)),
            'latLong': row.get('Lat Long', ''),
            
            # Additional
            'count': int(row.get('Count', 1))
        }
        
        customers.append(customer)
    
    return customers

def export_to_mongodb(db, customers):
    """Export customers to MongoDB"""
    collection = db['customers']
    
    # Clear existing data
    result = collection.delete_many({})
    print(f"✓ Cleared {result.deleted_count} existing customers")
    
    # Insert new data
    if len(customers) > 0:
        result = collection.insert_many(customers)
        print(f"✓ Inserted {len(result.inserted_ids)} customers")
    
    return len(customers)

def generate_analytics_summary(df):
    """Generate analytics summary for dashboard"""
    churn_col = 'Churn Label'
    
    summary = {
        'totalCustomers': len(df),
        'churnedCustomers': len(df[df[churn_col] == 'Yes']) if churn_col in df.columns else 0,
        'activeCustomers': len(df[df[churn_col] == 'No']) if churn_col in df.columns else len(df),
        'churnRate': (len(df[df[churn_col] == 'Yes']) / len(df) * 100) if churn_col in df.columns else 0,
        'avgMonthlyCharges': float(df['Monthly Charges'].mean()) if 'Monthly Charges' in df.columns else 0,
        'avgTenure': float(df['Tenure Months'].mean()) if 'Tenure Months' in df.columns else 0,
        'avgTotalCharges': float(pd.to_numeric(df['Total Charges'], errors='coerce').mean()) if 'Total Charges' in df.columns else 0,
        'avgChurnScore': float(df['Churn Score'].mean()) if 'Churn Score' in df.columns else 0,
        'avgCLTV': float(df['CLTV'].mean()) if 'CLTV' in df.columns else 0,
    }
    
    # Contract distribution
    if 'Contract' in df.columns:
        summary['contractDistribution'] = df['Contract'].value_counts().to_dict()
    
    # Internet service distribution
    if 'Internet Service' in df.columns:
        summary['internetServiceDistribution'] = df['Internet Service'].value_counts().to_dict()
    
    # Churn by contract
    if 'Contract' in df.columns and churn_col in df.columns:
        churn_by_contract = df.groupby('Contract')[churn_col].apply(
            lambda x: (x == 'Yes').sum()
        ).to_dict()
        summary['churnByContract'] = churn_by_contract
    
    # Churn reasons distribution
    if 'Churn Reason' in df.columns:
        churn_reasons = df[df[churn_col] == 'Yes']['Churn Reason'].value_counts().head(10).to_dict()
        summary['churnReasons'] = churn_reasons
    
    return summary

def save_analytics_to_mongodb(db, summary):
    """Save analytics summary to MongoDB"""
    collection = db['analytics']
    
    # Clear and insert
    collection.delete_many({})
    collection.insert_one(summary)
    print("✓ Saved analytics summary to MongoDB")

def main():
    print("\n" + "="*60)
    print("TELCO CUSTOMER CHURN → MONGODB EXPORT")
    print("="*60)
    
    # Load Dataset
    df, source_file = load_dataset()
    
    if df is None:
        print("\n⚠️ Please ensure telco_churn_test.xlsx exists in:")
        print(f"   {XLSX_PATH}")
        return
    
    # Connect to MongoDB
    db = connect_mongodb()
    
    if db is None:
        print("\n⚠️ Make sure MongoDB is running and MONGODB_URI is correct.")
        return
    
    # Prepare and export customer data
    print("\n🔧 Preparing customer data...")
    customers = prepare_customer_data(df)
    
    print(f"\n📤 Exporting {source_file} to MongoDB...")
    count = export_to_mongodb(db, customers)
    
    # Generate and save analytics
    print("\n📊 Generating analytics summary...")
    summary = generate_analytics_summary(df)
    save_analytics_to_mongodb(db, summary)
    
    # Summary
    print("\n" + "="*60)
    print(f"📊 EXPORT SUMMARY ({source_file})")
    print("="*60)
    print(f"  Total Customers: {summary['totalCustomers']}")
    print(f"  Churned: {summary['churnedCustomers']}")
    print(f"  Active: {summary['activeCustomers']}")
    print(f"  Churn Rate: {summary['churnRate']:.2f}%")
    print(f"  Avg Monthly Charges: ${summary['avgMonthlyCharges']:.2f}")
    print(f"  Avg Tenure: {summary['avgTenure']:.1f} months")
    print(f"  Avg Churn Score: {summary['avgChurnScore']:.1f}")
    print(f"  Avg CLTV: ${summary['avgCLTV']:.2f}")
    
    print("\n" + "="*60)
    print("✅ EXPORT COMPLETE!")
    print("="*60 + "\n")

if __name__ == "__main__":
    main()
