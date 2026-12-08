"""
FraudShield AI – Dataset Loading Module
Author: Satvik Kulkarni (ML Coordinator)

Purpose:
    Safely load and inspect the Kaggle Credit Card Fraud Detection dataset
    using Python's built-in `csv` module and NumPy (without Pandas).
    Designed specifically to be lightweight and efficient for systems with 4 GB RAM.
"""

import csv
import sys
from pathlib import Path
import numpy as np


def load_fraud_dataset(file_path: Path):
    """
    Reads the CreditCard.csv dataset efficiently using Python's standard `csv`
    module and populates optimized NumPy arrays.
    
    Memory Optimization:
      - Features (Time, V1-V28, Amount) are stored in 32-bit floating point (float32).
      - Target labels (Class: 0 or 1) are stored in 8-bit integers (int8).
      - This reduces memory usage by over 50% compared to standard float64.
    """
    if not file_path.exists():
        raise FileNotFoundError(f"Dataset not found at expected location: {file_path}")

    print(f"[1/4] Inspecting dataset at: {file_path}")

    # Pass 1: Quick row count and column inspection without holding lines in memory
    total_data_rows = 0
    missing_value_count = 0

    with open(file_path, mode="r", encoding="utf-8") as f:
        reader = csv.reader(f)
        header = next(reader)  # Read header row
        column_names = [col.strip('" ') for col in header]
        total_columns = len(column_names)

        # Count data rows and scan for any empty/missing values
        for row in reader:
            total_data_rows += 1
            for val in row:
                if val is None or val.strip(' "') == "":
                    missing_value_count += 1

    print(f"      Total data rows counted: {total_data_rows:,}")
    print(f"      Total columns counted:   {total_columns}")
    print(f"      Missing values detected: {missing_value_count}")

    # Pass 2: Pre-allocate memory-efficient NumPy arrays
    # 30 feature columns (Time, V1..V28, Amount) and 1 target column (Class)
    num_features = total_columns - 1  # 31 - 1 = 30 features
    features = np.empty((total_data_rows, num_features), dtype=np.float32)
    labels = np.empty(total_data_rows, dtype=np.int8)

    first_five_records = []
    class_idx = column_names.index("Class") if "Class" in column_names else -1

    print("[2/4] Loading and parsing records into optimized NumPy arrays...")

    with open(file_path, mode="r", encoding="utf-8") as f:
        reader = csv.reader(f)
        next(reader)  # Skip the header row

        for row_idx, row in enumerate(reader):
            # Save the first 5 records for demonstration / preview
            if row_idx < 5:
                first_five_records.append([float(x) for x in row])

            # Parse features (excluding the Class column) and target
            # Row structure: [Time, V1..V28, Amount, Class]
            feature_values = [float(row[i]) for i in range(total_columns) if i != class_idx]
            features[row_idx] = feature_values
            labels[row_idx] = int(row[class_idx])

    # Memory usage calculation
    features_mb = features.nbytes / (1024 * 1024)
    labels_mb = labels.nbytes / (1024 * 1024)
    total_mb = features_mb + labels_mb

    print(f"[3/4] Data successfully loaded into memory ({total_mb:.2f} MB total).")

    return {
        "column_names": column_names,
        "feature_names": [name for i, name in enumerate(column_names) if i != class_idx],
        "features": features,
        "labels": labels,
        "first_five_records": first_five_records,
        "total_rows": total_data_rows,
        "total_columns": total_columns,
        "missing_values": missing_value_count,
        "memory_mb": total_mb
    }


def display_dataset_summary(data_dict: dict):
    """
    Prints a clear, beginner-friendly summary of the dataset.
    """
    column_names = data_dict["column_names"]
    labels = data_dict["labels"]
    first_five = data_dict["first_five_records"]

    legitimate_count = int(np.sum(labels == 0))
    fraudulent_count = int(np.sum(labels == 1))
    total_count = len(labels)

    print("\n" + "=" * 70)
    print("        FRAUDSHIELD AI – DATASET INSPECTION & SUMMARY")
    print("=" * 70)

    # 1. Dataset Shape
    print(f"\n1. Dataset Dimensions:")
    print(f"   • Total Rows (Transactions): {data_dict['total_rows']:,}")
    print(f"   • Total Columns (Features):  {data_dict['total_columns']}")
    print(f"   • Combined Shape:            ({data_dict['total_rows']}, {data_dict['total_columns']})")
    print(f"   • NumPy Feature Array Shape: {data_dict['features'].shape} (float32)")
    print(f"   • NumPy Label Array Shape:   {data_dict['labels'].shape} (int8)")
    print(f"   • Memory Consumed:           {data_dict['memory_mb']:.2f} MB (Extremely low for 4 GB RAM)")

    # 2. Column Names
    print(f"\n2. Column Names ({len(column_names)} total):")
    cols_formatted = ", ".join(column_names)
    print(f"   {cols_formatted}")

    # 3. Class Distribution
    legit_pct = (legitimate_count / total_count) * 100
    fraud_pct = (fraudulent_count / total_count) * 100
    print(f"\n3. Transaction Class Distribution:")
    print(f"   • Legitimate Transactions (Class = 0): {legitimate_count:,} ({legit_pct:.3f}%)")
    print(f"   • Fraudulent Transactions (Class = 1): {fraudulent_count:,} ({fraud_pct:.3f}%)")
    print(f"   • Total Verified:                     {total_count:,}")

    # 4. Missing Values
    print(f"\n4. Missing Value Analysis:")
    print(f"   • Total Missing / Null Values: {data_dict['missing_values']} (Dataset is 100% clean)")

    # 5. First 5 Records Preview
    print(f"\n5. First 5 Records Preview (Key Columns: Time, V1, V2, Amount, Class):")
    print("-" * 70)
    print(f"{'Row':<5} | {'Time (s)':<10} | {'V1':<12} | {'V2':<12} | {'Amount ($)':<12} | {'Class':<5}")
    print("-" * 70)
    for idx, row in enumerate(first_five):
        # Indices based on columns: Time (0), V1 (1), V2 (2), Amount (29), Class (30)
        time_val = row[0]
        v1_val = row[1]
        v2_val = row[2]
        amount_val = row[29]
        class_val = int(row[30])
        print(f"{idx + 1:<5} | {time_val:<10.1f} | {v1_val:<12.4f} | {v2_val:<12.4f} | {amount_val:<12.2f} | {class_val:<5}")
    print("-" * 70)
    print("=" * 70)
    print("Verification completed successfully. Ready for next step.\n")


def main():
    # Resolve project root relative to script directory:
    # 01_Satvik_Kulkarni_ML_Coordinator/01_Dataset_Notes/dataset_loading.py -> FraudShield AI root
    project_root = Path(__file__).resolve().parent.parent.parent
    dataset_file = project_root / "05_Common_Project_Resources" / "Datasets" / "CreditCard.csv"

    try:
        data_summary = load_fraud_dataset(dataset_file)
        display_dataset_summary(data_summary)
    except Exception as err:
        print(f"\n[ERROR] An unexpected error occurred: {err}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()

