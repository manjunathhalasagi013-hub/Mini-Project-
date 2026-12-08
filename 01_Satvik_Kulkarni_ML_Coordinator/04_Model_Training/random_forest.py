"""
FraudShield AI – Step 6: Random Forest Model Training
Author: Satvik Kulkarni (ML Coordinator)

Purpose:
    Train our non-linear ensemble classification algorithm using Scikit-learn's
    RandomForestClassifier.
    - Reuses the stratified training features (X_train) and labels (y_train).
    - Configured with `class_weight='balanced_subsample'` to handle extreme fraud imbalance.
    - Optimized with constrained tree depth (`max_depth=10`) and `n_jobs=2` to ensure
      safe, fast, and stable execution on a 4 GB RAM Windows machine.
    - Saves the serialized model to 06_Saved_Models for subsequent evaluation.
"""

import sys
import time
from pathlib import Path
import numpy as np
from sklearn.ensemble import RandomForestClassifier
import joblib

# ------------------------------------------------------------------------------
# 1. SETUP PATHS & REUSE DATA PREPROCESSING MODULE (NO DUPLICATION)
# ------------------------------------------------------------------------------
SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent.parent

PREPROCESSING_DIR = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "03_Data_Preprocessing"
DATASET_NOTES_DIR = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "01_Dataset_Notes"

for directory in [PREPROCESSING_DIR, DATASET_NOTES_DIR]:
    if str(directory) not in sys.path:
        sys.path.insert(0, str(directory))

from data_preprocessing import preprocess_and_split_data


def train_random_forest(dataset_path: Path):
    """
    Trains, verifies, and serializes the Random Forest model.
    """
    print("\n" + "=" * 75)
    print("        FRAUDSHIELD AI – STEP 6: RANDOM FOREST MODEL TRAINING")
    print("=" * 75)

    # 1. Obtain stratified training and testing partitions
    print("\n[Step 1/3] Loading training partition from existing pipeline...")
    split_data = preprocess_and_split_data(dataset_path)
    X_train = split_data["X_train"]
    y_train = split_data["y_train"]
    feature_names = split_data["feature_names"]

    n_samples, n_features = X_train.shape
    n_legit = int(np.sum(y_train == 0))
    n_fraud = int(np.sum(y_train == 1))

    print("\n   • Dataset Summary for Training:")
    print(f"       - Algorithm:              Random Forest Classifier (Ensemble of Decision Trees)")
    print(f"       - Library:                Scikit-learn (sklearn.ensemble.RandomForestClassifier)")
    print(f"       - Feature Matrix Shape:   {X_train.shape} (float32)")
    print(f"       - Label Vector Shape:     {y_train.shape} (int8)")
    print(f"       - Total Training Samples: {n_samples:,}")
    print(f"       - Features Count:         {n_features}")
    print(f"       - Legitimate Samples (0): {n_legit:,} (99.827%)")
    print(f"       - Fraudulent Samples (1): {n_fraud:,} (0.173%)")

    # 2. Configure Random Forest Hyperparameters for 4 GB RAM
    # Why class_weight='balanced_subsample':
    # Calculates weights per bootstrap sample rather than the whole dataset,
    # giving each individual tree an optimal weighting for fraud detection.
    # Why max_depth=10:
    # Caps tree depth to prevent memory bloat and combat overfitting on imbalanced data.
    print("\n[Step 2/3] Initializing and Training Random Forest Classifier...")
    model = RandomForestClassifier(
        n_estimators=100,                   # 100 decision trees for robust voting
        max_depth=10,                       # Limits tree depth to preserve 4 GB RAM
        min_samples_split=10,               # Minimum samples required to split a node
        min_samples_leaf=4,                 # Smooths decision boundary, prevents overfitting
        max_features="sqrt",                # Evaluates sqrt(30) ≈ 5 features per split
        class_weight="balanced_subsample",  # Dynamic bootstrap-level balance weighting
        random_state=42,                    # Deterministic reproducibility
        n_jobs=2,                           # Uses 2 CPU threads to avoid memory pressure
        verbose=0
    )

    print("   • Hyperparameter Configuration:")
    print(f"       - n_estimators:      {model.n_estimators} trees")
    print(f"       - max_depth:         {model.max_depth} (memory-safe limit)")
    print(f"       - min_samples_split: {model.min_samples_split}")
    print(f"       - min_samples_leaf:  {model.min_samples_leaf}")
    print(f"       - max_features:      {model.max_features} (sqrt(30) ≈ 5)")
    print(f"       - class_weight:      {model.class_weight}")
    print(f"       - n_jobs:            {model.n_jobs} (lightweight multiprocessing)")
    print(f"       - random_state:      {model.random_state}")

    # Measure training time
    print("\n   • Fitting ensemble model (this may take 20-45 seconds)...")
    start_time = time.perf_counter()
    model.fit(X_train, y_train)
    training_duration = time.perf_counter() - start_time

    print("\n   • Training Execution Results:")
    print(f"       - Training Time:      {training_duration:.2f} seconds")
    print(f"       - Trees Constructed:  {len(model.estimators_)} trees")
    print(f"       - Model Classes:      {model.classes_} (0 = Legitimate, 1 = Fraudulent)")

    # Display Top 5 Most Important Features
    importances = model.feature_importances_
    top_indices = np.argsort(importances)[::-1][:5]
    print("\n   • Top 5 Fraud-Predictive Features identified by Random Forest:")
    for rank, idx in enumerate(top_indices, 1):
        print(f"       {rank}. {feature_names[idx]:<8}: {importances[idx] * 100:.2f}% importance")

    # 3. Save Model to 06_Saved_Models
    print("\n[Step 3/3] Saving Trained Model to Disk...")
    saved_models_dir = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "06_Saved_Models"
    saved_models_dir.mkdir(parents=True, exist_ok=True)

    model_file = saved_models_dir / "random_forest.pkl"
    joblib.dump(model, model_file, compress=3)  # Use compression to minimize file size

    # Verify saved file exists and can be reloaded
    if not model_file.exists():
        raise FileNotFoundError(f"Model file was not created: {model_file}")

    file_size_bytes = model_file.stat().st_size
    loaded_model = joblib.load(model_file)

    # Integrity verification
    assert len(loaded_model.estimators_) == model.n_estimators, "Loaded tree count mismatch!"
    assert np.array_equal(loaded_model.classes_, model.classes_), "Loaded classes mismatch!"

    print(f"   • Model Saved At:    {model_file}")
    print(f"   • File Size on Disk: {file_size_bytes:,} bytes (~{file_size_bytes / (1024 * 1024):.2f} MB)")
    print(f"   • Load Verification: SUCCESS (Model reloaded and verified with joblib)")

    print("\n" + "=" * 75)
    print("SUCCESS: Random Forest model training and saving completed cleanly.")
    print("Test set remains untouched for independent model evaluation in Step 7.")
    print("=" * 75 + "\n")

    return {
        "model": model,
        "model_file": model_file,
        "training_duration": training_duration,
        "classes": model.classes_,
        "feature_names": feature_names
    }


def main():
    dataset_path = PROJECT_ROOT / "05_Common_Project_Resources" / "Datasets" / "CreditCard.csv"
    try:
        train_random_forest(dataset_path)
    except Exception as err:
        print(f"\n[ERROR] Random Forest training failed: {err}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()

