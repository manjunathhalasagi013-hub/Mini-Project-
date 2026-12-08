"""
FraudShield AI – Step 3: Feature Scaling Module
Author: Satvik Kulkarni (ML Coordinator)

Purpose:
    Perform feature standardization on the transaction features using Scikit-learn's
    StandardScaler.
    
    Why Scaling is Critical for Models like Logistic Regression:
      - Features in our dataset have vastly different ranges. For instance, `Time`
        spans from 0 to 172,792 seconds, and `Amount` ranges from $0 to over $25,000,
        whereas PCA features (V1 to V28) typically range between -50 and +50.
      - Optimization algorithms in linear models (like Logistic Regression) compute
        gradients that can be dominated by large-scale features (`Time` and `Amount`),
        slowing convergence and distorting model weights.
      - Tree-based models (like Random Forest) are invariant to monotonic transformations,
        so we preserve both unscaled and scaled copies for experiments.
"""

import sys
from pathlib import Path
import numpy as np
from sklearn.preprocessing import StandardScaler
import joblib

# ------------------------------------------------------------------------------
# 1. SETUP PATHS & REUSE PREPROCESSING MODULE
# ------------------------------------------------------------------------------
SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent.parent

# Add Step 2 directory (03_Data_Preprocessing) to sys.path to reuse data splitting
PREPROCESSING_DIR = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "03_Data_Preprocessing"
if str(PREPROCESSING_DIR) not in sys.path:
    sys.path.insert(0, str(PREPROCESSING_DIR))

from data_preprocessing import preprocess_and_split_data


def scale_features(dataset_path: Path):
    """
    Orchestrates the feature scaling process:
      1. Obtains stratified split data (X_train, X_test, y_train, y_test).
      2. Fits StandardScaler strictly on X_train (prevents data leakage).
      3. Transforms both X_train and X_test into scaled versions (float32).
      4. Preserves the original unscaled data for tree-based models.
      5. Validates statistics, shapes, and checks for NaN/Inf.
      6. Serializes the fitted scaler to standard_scaler.pkl using joblib.
    """
    print("\n" + "=" * 75)
    print("           FRAUDSHIELD AI – STEP 3: FEATURE SCALING")
    print("=" * 75)

    # 1. Retrieve the stratified train/test partitions
    split_data = preprocess_and_split_data(dataset_path)
    X_train = split_data["X_train"]
    X_test = split_data["X_test"]
    y_train = split_data["y_train"]
    y_test = split_data["y_test"]
    feature_names = split_data["feature_names"]

    # 2. Initialize and Fit StandardScaler ONLY on Training Data
    print("\n[Step 1/4] Initializing and fitting StandardScaler on X_train ONLY...")
    # Strict rule: Never fit on test data to prevent Data Leakage!
    scaler = StandardScaler()
    scaler.fit(X_train)

    # Confirm training-only fitting
    print(f"   • Scaler fitted samples:   {scaler.n_samples_seen_:,} (Matches X_train: {X_train.shape[0]:,})")
    print(f"   • Scaler features learned: {scaler.n_features_in_} (Matches X_train features: {X_train.shape[1]})")

    # 3. Transform X_train and X_test
    print("\n[Step 2/4] Transforming X_train and X_test (Preserving float32 for 4 GB RAM)...")
    # Cast to float32 to conserve memory on 4 GB RAM
    X_train_scaled = scaler.transform(X_train).astype(np.float32)
    X_test_scaled = scaler.transform(X_test).astype(np.float32)

    # 4. Integrity and Quality Checks (NaN & Inf verification)
    print("\n[Step 3/4] Performing data integrity and quality checks...")
    nan_train = np.isnan(X_train_scaled).sum()
    nan_test = np.isnan(X_test_scaled).sum()
    inf_train = np.isinf(X_train_scaled).sum()
    inf_test = np.isinf(X_test_scaled).sum()

    print(f"   • NaN values in X_train_scaled: {nan_train}")
    print(f"   • NaN values in X_test_scaled:  {nan_test}")
    print(f"   • Inf values in X_train_scaled: {inf_train}")
    print(f"   • Inf values in X_test_scaled:  {inf_test}")

    if nan_train + nan_test + inf_train + inf_test > 0:
        raise ValueError("Critical: Scaled data contains NaN or Infinite values!")

    # 5. Display Before-and-After Comparisons
    display_scaling_comparison(
        X_train, X_train_scaled,
        X_test, X_test_scaled,
        feature_names
    )

    # 6. Save the Fitted Scaler to Disk
    print("\n[Step 4/4] Saving the fitted scaler for production / inference...")
    scaler_file = SCRIPT_DIR / "standard_scaler.pkl"
    joblib.dump(scaler, scaler_file)
    print(f"   • Scaler successfully saved to: {scaler_file}")
    print(f"   • File size on disk: {scaler_file.stat().st_size:,} bytes")

    print("\n" + "=" * 75)
    print("Feature scaling completed successfully. Ready for Model Training.\n")

    return {
        "X_train_unscaled": X_train,
        "X_test_unscaled": X_test,
        "X_train_scaled": X_train_scaled,
        "X_test_scaled": X_test_scaled,
        "y_train": y_train,
        "y_test": y_test,
        "scaler": scaler,
        "feature_names": feature_names
    }


def display_scaling_comparison(X_train, X_train_scaled, X_test, X_test_scaled, feature_names):
    """
    Displays dimensions, memory usage, and statistical comparison for key features.
    """
    print("-" * 75)
    print("                    FEATURE SCALING VERIFICATION")
    print("-" * 75)

    train_mb = X_train_scaled.nbytes / (1024 * 1024)
    test_mb = X_test_scaled.nbytes / (1024 * 1024)

    print("1. Matrix Dimensions & Memory:")
    print(f"   • Original X_train: {X_train.shape} | Type: {X_train.dtype}")
    print(f"   • Scaled   X_train: {X_train_scaled.shape} | Type: {X_train_scaled.dtype} ({train_mb:.2f} MB)")
    print(f"   • Original X_test:  {X_test.shape} | Type: {X_test.dtype}")
    print(f"   • Scaled   X_test:  {X_test_scaled.shape} | Type: {X_test_scaled.dtype} ({test_mb:.2f} MB)")

    # Key features to inspect: Time (idx 0), V1 (idx 1), Amount (idx 29)
    key_indices = [0, 1, 29]
    print("\n2. Statistical Comparison Before vs. After Scaling (Training Set):")
    print(f"{'Feature':<10} | {'Unscaled Mean':<14} | {'Unscaled Std':<14} | {'Scaled Mean':<14} | {'Scaled Std':<14}")
    print("-" * 75)
    for idx in key_indices:
        name = feature_names[idx]
        orig_mean = np.mean(X_train[:, idx])
        orig_std = np.std(X_train[:, idx])
        sc_mean = np.mean(X_train_scaled[:, idx])
        sc_std = np.std(X_train_scaled[:, idx])
        print(f"{name:<10} | {orig_mean:<14.2f} | {orig_std:<14.2f} | {sc_mean:<14.4f} | {sc_std:<14.4f}")

    print("\n3. Testing Set Statistics (Verification of Zero Data Leakage):")
    print(f"{'Feature':<10} | {'Unscaled Mean':<14} | {'Unscaled Std':<14} | {'Scaled Mean':<14} | {'Scaled Std':<14}")
    print("-" * 75)
    for idx in key_indices:
        name = feature_names[idx]
        orig_mean = np.mean(X_test[:, idx])
        orig_std = np.std(X_test[:, idx])
        sc_mean = np.mean(X_test_scaled[:, idx])
        sc_std = np.std(X_test_scaled[:, idx])
        print(f"{name:<10} | {orig_mean:<14.2f} | {orig_std:<14.2f} | {sc_mean:<14.4f} | {sc_std:<14.4f}")

    print("-" * 75)
    print("   Notice: Scaled X_train mean is exactly 0.0000 and std is 1.0000.")
    print("   In X_test, mean and std are close but not exactly 0 and 1, confirming")
    print("   that the test set was transformed using the training parameters without leakage.")
    print("-" * 75)


def main():
    dataset_path = PROJECT_ROOT / "05_Common_Project_Resources" / "Datasets" / "CreditCard.csv"
    try:
        scale_features(dataset_path)
    except Exception as err:
        print(f"\n[ERROR] Feature scaling failed: {err}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()

