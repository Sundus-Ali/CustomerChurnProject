"""
Exploratory Data Analysis (EDA) for Telco Churn Datasets
Analyzes all 4 datasets with visualizations and statistics
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import os
from pathlib import Path

# Create output directories
OUTPUT_DIR = Path("outputs")
OUTPUT_DIR.mkdir(exist_ok=True)

DATASETS_DIR = Path("datasets")

def load_datasets():
    """Load all 4 CSV files"""
    datasets = {}
    
    for i in range(1, 5):
        file_path = DATASETS_DIR / f"dataset{i}.csv"
        if file_path.exists():
            datasets[f"dataset{i}"] = pd.read_csv(file_path)
            print(f"✓ Loaded dataset{i}.csv: {len(datasets[f'dataset{i}'])} rows")
        else:
            print(f"✗ File not found: {file_path}")
    
    return datasets

def basic_statistics(df, name):
    """Generate basic statistics for a dataset"""
    print(f"\n{'='*60}")
    print(f"DATASET: {name}")
    print(f"{'='*60}")
    
    print(f"\n📊 Shape: {df.shape[0]} rows, {df.shape[1]} columns")
    
    print(f"\n📋 Column Data Types:")
    print(df.dtypes)
    
    print(f"\n📈 Summary Statistics (Numerical):")
    print(df.describe())
    
    print(f"\n❓ Missing Values:")
    missing = df.isnull().sum()
    missing_pct = (missing / len(df) * 100).round(2)
    missing_df = pd.DataFrame({'Missing': missing, 'Percentage': missing_pct})
    print(missing_df[missing_df['Missing'] > 0])
    
    if 'Churn' in df.columns:
        print(f"\n🎯 Target Variable (Churn) Distribution:")
        print(df['Churn'].value_counts())
        print(f"Churn Rate: {(df['Churn'].value_counts(normalize=True) * 100).round(2)}%")
    
    return df

def plot_numerical_distributions(df, name):
    """Plot histograms for numerical columns"""
    numerical_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    
    if len(numerical_cols) == 0:
        return
    
    n_cols = min(3, len(numerical_cols))
    n_rows = (len(numerical_cols) + n_cols - 1) // n_cols
    
    fig, axes = plt.subplots(n_rows, n_cols, figsize=(15, 4*n_rows))
    axes = axes.flatten() if n_rows * n_cols > 1 else [axes]
    
    for idx, col in enumerate(numerical_cols):
        if idx < len(axes):
            axes[idx].hist(df[col].dropna(), bins=30, edgecolor='black', alpha=0.7)
            axes[idx].set_title(f'{col}')
            axes[idx].set_xlabel(col)
            axes[idx].set_ylabel('Frequency')
    
    # Hide unused subplots
    for idx in range(len(numerical_cols), len(axes)):
        axes[idx].set_visible(False)
    
    plt.suptitle(f'Numerical Distributions - {name}', fontsize=14, fontweight='bold')
    plt.tight_layout()
    plt.savefig(OUTPUT_DIR / f'{name}_numerical_distributions.png', dpi=150)
    plt.close()
    print(f"  ✓ Saved: {name}_numerical_distributions.png")

def plot_categorical_distributions(df, name):
    """Plot count plots for categorical columns"""
    categorical_cols = df.select_dtypes(include=['object']).columns.tolist()
    
    # Limit to columns with reasonable cardinality
    categorical_cols = [col for col in categorical_cols if df[col].nunique() <= 10]
    
    if len(categorical_cols) == 0:
        return
    
    n_cols = min(3, len(categorical_cols))
    n_rows = (len(categorical_cols) + n_cols - 1) // n_cols
    
    fig, axes = plt.subplots(n_rows, n_cols, figsize=(15, 4*n_rows))
    axes = axes.flatten() if n_rows * n_cols > 1 else [axes]
    
    for idx, col in enumerate(categorical_cols):
        if idx < len(axes):
            value_counts = df[col].value_counts()
            axes[idx].bar(value_counts.index.astype(str), value_counts.values, edgecolor='black', alpha=0.7)
            axes[idx].set_title(f'{col}')
            axes[idx].set_xlabel(col)
            axes[idx].set_ylabel('Count')
            axes[idx].tick_params(axis='x', rotation=45)
    
    # Hide unused subplots
    for idx in range(len(categorical_cols), len(axes)):
        axes[idx].set_visible(False)
    
    plt.suptitle(f'Categorical Distributions - {name}', fontsize=14, fontweight='bold')
    plt.tight_layout()
    plt.savefig(OUTPUT_DIR / f'{name}_categorical_distributions.png', dpi=150)
    plt.close()
    print(f"  ✓ Saved: {name}_categorical_distributions.png")

def plot_boxplots(df, name):
    """Plot boxplots for numerical columns"""
    numerical_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    
    if len(numerical_cols) == 0:
        return
    
    n_cols = min(3, len(numerical_cols))
    n_rows = (len(numerical_cols) + n_cols - 1) // n_cols
    
    fig, axes = plt.subplots(n_rows, n_cols, figsize=(15, 4*n_rows))
    axes = axes.flatten() if n_rows * n_cols > 1 else [axes]
    
    for idx, col in enumerate(numerical_cols):
        if idx < len(axes):
            axes[idx].boxplot(df[col].dropna())
            axes[idx].set_title(f'{col}')
            axes[idx].set_ylabel(col)
    
    # Hide unused subplots
    for idx in range(len(numerical_cols), len(axes)):
        axes[idx].set_visible(False)
    
    plt.suptitle(f'Box Plots - {name}', fontsize=14, fontweight='bold')
    plt.tight_layout()
    plt.savefig(OUTPUT_DIR / f'{name}_boxplots.png', dpi=150)
    plt.close()
    print(f"  ✓ Saved: {name}_boxplots.png")

def plot_correlation_heatmap(df, name):
    """Plot correlation heatmap for numerical columns"""
    numerical_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    
    if len(numerical_cols) < 2:
        return
    
    correlation_matrix = df[numerical_cols].corr()
    
    plt.figure(figsize=(12, 10))
    sns.heatmap(correlation_matrix, annot=True, cmap='coolwarm', center=0, 
                fmt='.2f', square=True, linewidths=0.5)
    plt.title(f'Correlation Heatmap - {name}', fontsize=14, fontweight='bold')
    plt.tight_layout()
    plt.savefig(OUTPUT_DIR / f'{name}_correlation_heatmap.png', dpi=150)
    plt.close()
    print(f"  ✓ Saved: {name}_correlation_heatmap.png")

def plot_churn_analysis(df, name):
    """Plot churn-specific analysis if Churn column exists"""
    if 'Churn' not in df.columns:
        return
    
    fig, axes = plt.subplots(2, 2, figsize=(14, 12))
    
    # 1. Churn Distribution
    churn_counts = df['Churn'].value_counts()
    axes[0, 0].pie(churn_counts.values, labels=churn_counts.index, autopct='%1.1f%%', 
                   colors=['#2ecc71', '#e74c3c'], startangle=90)
    axes[0, 0].set_title('Churn Distribution')
    
    # 2. Churn by Contract Type (if exists)
    if 'Contract' in df.columns:
        contract_churn = df.groupby(['Contract', 'Churn']).size().unstack(fill_value=0)
        contract_churn.plot(kind='bar', ax=axes[0, 1], color=['#2ecc71', '#e74c3c'])
        axes[0, 1].set_title('Churn by Contract Type')
        axes[0, 1].set_xlabel('Contract')
        axes[0, 1].tick_params(axis='x', rotation=45)
        axes[0, 1].legend(['No Churn', 'Churn'])
    
    # 3. Monthly Charges by Churn
    if 'MonthlyCharges' in df.columns:
        df.boxplot(column='MonthlyCharges', by='Churn', ax=axes[1, 0])
        axes[1, 0].set_title('Monthly Charges by Churn Status')
        axes[1, 0].set_xlabel('Churn')
        plt.suptitle('')  # Remove default title
    
    # 4. Tenure by Churn
    if 'tenure' in df.columns:
        df.boxplot(column='tenure', by='Churn', ax=axes[1, 1])
        axes[1, 1].set_title('Tenure by Churn Status')
        axes[1, 1].set_xlabel('Churn')
        plt.suptitle('')  # Remove default title
    
    plt.suptitle(f'Churn Analysis - {name}', fontsize=14, fontweight='bold', y=1.02)
    plt.tight_layout()
    plt.savefig(OUTPUT_DIR / f'{name}_churn_analysis.png', dpi=150)
    plt.close()
    print(f"  ✓ Saved: {name}_churn_analysis.png")

def generate_eda_report(datasets):
    """Generate comprehensive EDA report"""
    report_path = OUTPUT_DIR / "eda_report.txt"
    
    with open(report_path, 'w') as f:
        f.write("=" * 80 + "\n")
        f.write("TELCO CHURN DATASETS - EXPLORATORY DATA ANALYSIS REPORT\n")
        f.write("=" * 80 + "\n\n")
        
        for name, df in datasets.items():
            f.write(f"\n{'='*60}\n")
            f.write(f"DATASET: {name}\n")
            f.write(f"{'='*60}\n\n")
            
            f.write(f"Shape: {df.shape[0]} rows, {df.shape[1]} columns\n\n")
            
            f.write("Columns:\n")
            for col in df.columns:
                f.write(f"  - {col} ({df[col].dtype})\n")
            
            f.write(f"\nMissing Values:\n")
            missing = df.isnull().sum()
            for col, count in missing.items():
                if count > 0:
                    f.write(f"  - {col}: {count} ({count/len(df)*100:.2f}%)\n")
            
            if 'Churn' in df.columns:
                f.write(f"\nChurn Distribution:\n")
                churn_counts = df['Churn'].value_counts()
                for val, count in churn_counts.items():
                    f.write(f"  - {val}: {count} ({count/len(df)*100:.2f}%)\n")
            
            f.write("\n" + "-"*60 + "\n")
    
    print(f"\n✓ EDA Report saved: {report_path}")

def main():
    print("\n" + "="*60)
    print("TELCO CHURN - EXPLORATORY DATA ANALYSIS")
    print("="*60)
    
    # Check if datasets folder exists
    if not DATASETS_DIR.exists():
        DATASETS_DIR.mkdir(exist_ok=True)
        print(f"\n⚠️  Created 'datasets' folder. Please add your CSV files:")
        print(f"   - {DATASETS_DIR}/dataset1.csv")
        print(f"   - {DATASETS_DIR}/dataset2.csv")
        print(f"   - {DATASETS_DIR}/dataset3.csv")
        print(f"   - {DATASETS_DIR}/dataset4.csv")
        return
    
    # Load datasets
    datasets = load_datasets()
    
    if len(datasets) == 0:
        print("\n⚠️  No datasets found! Please add CSV files to the 'datasets' folder.")
        return
    
    # Analyze each dataset
    for name, df in datasets.items():
        print(f"\n📊 Analyzing {name}...")
        basic_statistics(df, name)
        
        print(f"\n📈 Generating visualizations for {name}...")
        plot_numerical_distributions(df, name)
        plot_categorical_distributions(df, name)
        plot_boxplots(df, name)
        plot_correlation_heatmap(df, name)
        plot_churn_analysis(df, name)
    
    # Generate report
    generate_eda_report(datasets)
    
    print("\n" + "="*60)
    print("✅ EDA COMPLETE!")
    print(f"📁 Visualizations saved to: {OUTPUT_DIR.absolute()}")
    print("="*60 + "\n")

if __name__ == "__main__":
    main()
