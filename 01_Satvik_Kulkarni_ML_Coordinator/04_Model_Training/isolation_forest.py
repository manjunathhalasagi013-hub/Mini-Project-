"""
FraudShield AI – Step 8.2: Isolation Forest Model Training
Author: Satvik Kulkarni (ML Coordinator)

Purpose:
    Train an unsupervised anomaly detection model using Scikit-learn's IsolationForest.
    
Key Scientific Safeguards:
    1. Unsupervised Paradigm: Trained solely on X_train. y_train is strictly NEVER passed
       to the model's .fit() method, ensuring zero label leakage and pure anomaly isolation.
    2. Feature Invariance: Trained on unscaled features because tree-based isolation mechanisms
       are monotonic and invariant to feature scaling.
    3. Resource-Conscious Settings: Configured with max_samples=256 and n_jobs=2 to ensure
       fast, stable, and low-memory (< 200 MB) execution on a 4 GB RAM Windows computer.
    4. Model Serialization: Persisted with Joblib (compression level 3) to 06_Saved_Models.
"""

import sys
import time
from pathlib import Path
import numpy as np
from sklearn.ensemble import IsolationForest
import joblib

# ------------------------------------------------------------------------------
# 1. SETUP PATHS & REUSE PIPELINE (NO DUPLICATION)
# ------------------------------------------------------------------------------
SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent.parent

PREPROCESSING_DIR = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "03_Data_Preprocessing"
DATASET_NOTES_DIR = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "01_Dataset_Notes"

for directory in [PREPROCESSING_DIR, DATASET_NOTES_DIR]:
    if str(directory) not in sys.path:
        sys.path.insert(0, str(directory))

from data_preprocessing import preprocess_and_split_data


def train_isolation_forest(dataset_path: Path):
    """
    Trains, verifies, and serializes the Isolation Forest anomaly detector.
    """
    print("\n" + "=" * 75)
    print("      FRAUDSHIELD AI – STEP 8.2: ISOLATION FOREST MODEL TRAINING")
    print("=" * 75)

    # 1. Obtain stratified training and testing partitions
    print("\n[Step 1/3] Loading training partition from existing pipeline...")
    split_data = preprocess_and_split_data(dataset_path)
    X_train = split_data["X_train"]
    y_train = split_data["y_train"]
    feature_names = split_data["feature_names"]

    n_samples, n_features = X_train.shape
    n_legit_train = int(np.sum(y_train == 0))
    n_fraud_train = int(np.sum(y_train == 1))

    print("\n   • Dataset Summary for Training:")
    print(f"       - Algorithm:              Isolation Forest (iForest Anomaly Detector)")
    print(f"       - Library:                Scikit-learn (sklearn.ensemble.IsolationForest)")
    print(f"       - Training Paradigm:      UNSUPERVISED (Zero labels passed to model)")
    print(f"       - Feature Matrix Shape:   {X_train.shape} (float32)")
    print(f"       - Training Samples:       {n_samples:,} transactions")
    print(f"       - Feature Count:          {n_features} numerical attributes")
    print(f"       - Background Fraud Count: {n_fraud_train:,} frauds ({n_fraud_train / n_samples * 100:.3f}% hidden in training)")

    # 2. Configure and Train Isolation Forest
    print("\n[Step 2/3] Configuring & Training Isolation Forest...")
    print("   • Hyperparameters:")
    print("       - n_estimators:   100 (number of isolation trees)")
    print("       - max_samples:    256 (subsampling size per tree to prevent swamping/masking)")
    print("       - contamination:  'auto' (data-driven baseline offset threshold)")
    print("       - random_state:   42 (deterministic reproducibility)")
    print("       - n_jobs:         2 (dual-core concurrency for 4 GB RAM stability)")

    model = IsolationForest(
        n_estimators=100,
        max_samples=256,
        contamination="auto",
        random_state=42,
        n_jobs=2
    )

    # SCIENTIFIC SAFEGUARD:
    # Isolation Forest is an unsupervised algorithm. y_train must NEVER be passed.
    print("\n   • Executing model.fit(X_train) without ground truth labels...")
    start_time = time.perf_counter()
    model.fit(X_train)
    training_duration = time.perf_counter() - start_time

    print(f"   • Model Fitting Completed in: {training_duration:.2f} seconds")
    print(f"   • Trees Built:                {len(model.estimators_)}")
    print(f"   • Max Samples Per Tree:       {model.max_samples_}")
    print(f"   • Decision Offset (offset_):   {model.offset_:.6f}")

    # 3. Save Model to 06_Saved_Models
    print("\n[Step 3/3] Saving Trained Model to Disk...")
    saved_models_dir = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "06_Saved_Models"
    saved_models_dir.mkdir(parents=True, exist_ok=True)

    model_file = saved_models_dir / "isolation_forest.pkl"
    joblib.dump(model, model_file, compress=3)

    if not model_file.exists():
        raise FileNotFoundError(f"Model file was not created: {model_file}")

    file_size_bytes = model_file.stat().st_size
    loaded_model = joblib.load(model_file)

    # Integrity verification
    assert len(loaded_model.estimators_) == model.n_estimators, "Loaded tree count mismatch!"
    assert loaded_model.contamination == model.contamination, "Contamination parameter mismatch!"
    assert loaded_model.max_samples_ == model.max_samples_, "Max samples parameter mismatch!"
    assert loaded_model.offset_ == model.offset_, "Decision offset mismatch!"
    assert loaded_model.n_features_in_ == model.n_features_in_, "Input feature count mismatch!"

    print(f"   • Model Saved At:    {model_file}")
    print(f"   • File Size on Disk: {file_size_bytes:,} bytes (~{file_size_bytes / (1024 * 1024):.2f} MB)")
    print(f"   • Load Verification: SUCCESS (Model reloaded and configuration verified)")

    print("\n" + "=" * 75)
    print("SUCCESS: Isolation Forest unsupervised training completed cleanly.")
    print("Test set remains untouched for independent evaluation in Step 8.2.")
    print("=" * 75 + "\n")

    return {
        "model": model,
        "model_file": model_file,
        "training_duration": training_duration,
        "feature_names": feature_names,
        "offset": float(model.offset_),
        "n_samples": n_samples
    }


def main():
    dataset_path = PROJECT_ROOT / "05_Common_Project_Resources" / "Datasets" / "CreditCard.csv"
    try:
        train_isolation_forest(dataset_path)
    except Exception as err:
        print(f"\n[ERROR] Isolation Forest training failed: {err}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()

