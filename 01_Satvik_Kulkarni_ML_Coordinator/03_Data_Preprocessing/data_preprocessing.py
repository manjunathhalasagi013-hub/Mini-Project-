"""
FraudShield AI – Step 2: Data Preprocessing & Stratified Splitting
Author: Satvik Kulkarni (ML Coordinator)

Purpose:
    Prepare the Credit Card Fraud Detection dataset for Machine Learning:
    1. Reuses the memory-efficient loader from Step 1 (no Pandas).
    2. Separates 30 numerical features (X) and the target label (y).
    3. Performs an 80/20 train/test split using Scikit-learn with stratification.
    4. Validates data types, shapes, and class proportions.
"""

import sys
from pathlib import Path
import numpy as np
from sklearn.model_selection import train_test_split

# ------------------------------------------------------------------------------
# 1. SETUP PATHS & REUSE LOADER FUNCTION (NO DUPLICATION)
# ------------------------------------------------------------------------------
# Locate FraudShield AI project root directory
SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent.parent

# Add Step 1 directory (01_Dataset_Notes) to system path to import load_fraud_dataset
DATASET_NOTES_DIR = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "01_Dataset_Notes"
if str(DATASET_NOTES_DIR) not in sys.path:
    sys.path.insert(0, str(DATASET_NOTES_DIR))

# Import the validated loader function
from dataset_loading import load_fraud_dataset


def preprocess_and_split_data(dataset_path: Path):
    """
    Loads dataset, extracts features and labels, and splits into train/test sets.
    
    Why Stratification is Critical:
      Our dataset is severely imbalanced (only 0.173% fraudulent transactions).
      If we used a standard random split without `stratify=y`, the test set might
      receive too few or even zero fraud samples just by chance.
      Stratification guarantees that both the training set and testing set
      receive the exact same proportion of legitimate vs. fraudulent transactions
      as the original dataset (~99.827% legitimate, ~0.173% fraudulent).
    """
    print("\n" + "=" * 75)
    print("        FRAUDSHIELD AI – STEP 2: DATA PREPROCESSING & SPLITTING")
    print("=" * 75)

    # 1. Load dataset using the Step 1 loader
    print("\n[Step 1/4] Loading dataset using existing loader...")
    raw_data = load_fraud_dataset(dataset_path)

    # 2. Extract Features (X) and Target Labels (y)
    print("\n[Step 2/4] Separating features (X) and target labels (y)...")
    X = raw_data["features"]  # 30 transaction features (Time, V1-V28, Amount)
    y = raw_data["labels"]    # 1 target column (Class: 0 = Legitimate, 1 = Fraudulent)

    print(f"   • Full Feature Matrix (X) Shape: {X.shape}")
    print(f"   • Full Feature Matrix (X) Type:  {X.dtype} (Optimized for 4 GB RAM)")
    print(f"   • Full Target Vector  (y) Shape: {y.shape}")
    print(f"   • Full Target Vector  (y) Type:  {y.dtype}")

    # 3. Perform Stratified Train-Test Split (80% Train, 20% Test)
    print("\n[Step 3/4] Performing Stratified Train-Test Split (80% Train / 20% Test)...")
    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.20,          # 20% held out for model evaluation
        random_state=42,         # Ensures reproducible results across runs
        stratify=y               # Preserves the 0.173% fraud ratio in both sets
    )

    # 4. Verify Shapes and Types
    print("\n[Step 4/4] Verifying split dimensions, memory, and class distributions...")

    # Calculate transaction counts
    train_total = len(y_train)
    test_total = len(y_test)

    train_legit = int(np.sum(y_train == 0))
    train_fraud = int(np.sum(y_train == 1))

    test_legit = int(np.sum(y_test == 0))
    test_fraud = int(np.sum(y_test == 1))

    train_fraud_pct = (train_fraud / train_total) * 100
    test_fraud_pct = (test_fraud / test_total) * 100

    # Calculate memory consumed by the split arrays
    train_mb = (X_train.nbytes + y_train.nbytes) / (1024 * 1024)
    test_mb = (X_test.nbytes + y_test.nbytes) / (1024 * 1024)

    # Display Verification Report
    print("-" * 75)
    print("                    DATASET SPLIT VERIFICATION")
    print("-" * 75)
    print(f"• Training Set (80%):")
    print(f"    - X_train Shape: {X_train.shape} | Data Type: {X_train.dtype}")
    print(f"    - y_train Shape: {y_train.shape} | Data Type: {y_train.dtype}")
    print(f"    - Total Rows:    {train_total:,}")
    print(f"    - Legitimate (0): {train_legit:,} ({100 - train_fraud_pct:.3f}%)")
    print(f"    - Fraudulent (1): {train_fraud:,} ({train_fraud_pct:.3f}%)")
    print(f"    - Memory in RAM:  {train_mb:.2f} MB")

    print(f"\n• Testing Set (20%):")
    print(f"    - X_test Shape:  {X_test.shape} | Data Type: {X_test.dtype}")
    print(f"    - y_test Shape:  {y_test.shape} | Data Type: {y_test.dtype}")
    print(f"    - Total Rows:    {test_total:,}")
    print(f"    - Legitimate (0): {test_legit:,} ({100 - test_fraud_pct:.3f}%)")
    print(f"    - Fraudulent (1): {test_fraud:,} ({test_fraud_pct:.3f}%)")
    print(f"    - Memory in RAM:  {test_mb:.2f} MB")

    # Confirm float32 preservation
    is_float32 = (X_train.dtype == np.float32) and (X_test.dtype == np.float32)
    print("\n• Data Type Integrity Check:")
    print(f"    - Features remain float32: {'CONFIRMED (True)' if is_float32 else 'FAILED'}")

    print("=" * 75)
    print("Preprocessing completed successfully. Data is ready for feature scaling/training.\n")

    return {
        "X_train": X_train,
        "X_test": X_test,
        "y_train": y_train,
        "y_test": y_test,
        "feature_names": raw_data["feature_names"]
    }


def main():
    dataset_path = PROJECT_ROOT / "05_Common_Project_Resources" / "Datasets" / "CreditCard.csv"
    try:
        preprocess_and_split_data(dataset_path)
    except Exception as e:
        print(f"\n[ERROR] Preprocessing failed: {e}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()

