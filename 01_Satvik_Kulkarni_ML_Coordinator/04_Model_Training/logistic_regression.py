"""
FraudShield AI – Step 4: Logistic Regression Model Training
Author: Satvik Kulkarni (ML Coordinator)

Purpose:
    Train our baseline classification algorithm using Scikit-learn's Logistic Regression.
    - Reuses the standardized training features (X_train_scaled) and labels (y_train).
    - Configured with `class_weight='balanced'` to counter extreme fraud imbalance.
    - Evaluated for training convergence and saved with joblib for subsequent evaluation.
"""

import sys
import time
from pathlib import Path
import numpy as np
from sklearn.linear_model import LogisticRegression
import joblib

# ------------------------------------------------------------------------------
# 1. SETUP PATHS & REUSE FEATURE SCALING MODULE (NO DUPLICATION)
# ------------------------------------------------------------------------------
SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent.parent

# Register previous step directories to import pipeline modules cleanly
FEATURE_SCALING_DIR = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "04_Feature_Scaling"
PREPROCESSING_DIR = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "03_Data_Preprocessing"
DATASET_NOTES_DIR = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "01_Dataset_Notes"

for directory in [FEATURE_SCALING_DIR, PREPROCESSING_DIR, DATASET_NOTES_DIR]:
    if str(directory) not in sys.path:
        sys.path.insert(0, str(directory))

from feature_scaling import scale_features


def train_logistic_regression(dataset_path: Path):
    """
    Trains, verifies, and serializes the Logistic Regression model.
    """
    print("\n" + "=" * 75)
    print("      FRAUDSHIELD AI – STEP 4: LOGISTIC REGRESSION TRAINING")
    print("=" * 75)

    # 1. Obtain scaled training and testing partitions
    scaled_data = scale_features(dataset_path)
    X_train_scaled = scaled_data["X_train_scaled"]
    y_train = scaled_data["y_train"]
    feature_names = scaled_data["feature_names"]

    # Calculate dataset metrics
    n_samples, n_features = X_train_scaled.shape
    n_legit = int(np.sum(y_train == 0))
    n_fraud = int(np.sum(y_train == 1))

    print("\n[Step 1/3] Training Dataset Summary:")
    print(f"   • Model Name:             Logistic Regression (Baseline Classifier)")
    print(f"   • Algorithm Library:      Scikit-learn (sklearn.linear_model.LogisticRegression)")
    print(f"   • Training Matrix Shape:  {X_train_scaled.shape} (float32)")
    print(f"   • Training Labels Shape:  {y_train.shape} (int8)")
    print(f"   • Total Training Samples: {n_samples:,}")
    print(f"   • Total Features:         {n_features}")
    print(f"   • Legitimate Samples:     {n_legit:,} (Class = 0)")
    print(f"   • Fraudulent Samples:     {n_fraud:,} (Class = 1)")

    # 2. Configure Logistic Regression
    # Why class_weight='balanced':
    # Since only 0.173% of transactions are fraudulent, standard loss would favor
    # predicting legitimate always. Balanced weighting penalizes misclassifying
    # fraudulent transactions proportionally to the class ratio (~577:1).
    print("\n[Step 2/3] Initializing and Training Logistic Regression...")
    model = LogisticRegression(
        class_weight="balanced",
        max_iter=1000,
        solver="lbfgs",
        random_state=42
    )

    print("   • Hyperparameter Configuration:")
    print(f"       - class_weight: {model.class_weight} (automatic inverse-frequency penalty)")
    print(f"       - max_iter:     {model.max_iter} (sufficient iterations for convergence)")
    print(f"       - solver:       {model.solver} (Limited-memory BFGS quasi-Newton optimizer)")
    print(f"       - random_state: {model.random_state} (guarantees reproducibility)")

    # Measure training time
    start_time = time.perf_counter()
    model.fit(X_train_scaled, y_train)
    training_duration = time.perf_counter() - start_time

    # Verify convergence
    iterations_used = int(model.n_iter_[0])
    converged = iterations_used < model.max_iter

    print("\n   • Training Execution Results:")
    print(f"       - Training Time:   {training_duration:.4f} seconds")
    print(f"       - Iterations Used: {iterations_used} / {model.max_iter}")
    print(f"       - Converged:       {'YES (Successfully Converged)' if converged else 'NO (Reached max_iter)'}")
    print(f"       - Model Classes:   {model.classes_} (0 = Legitimate, 1 = Fraudulent)")

    # 3. Save Model to 06_Saved_Models
    print("\n[Step 3/3] Saving Trained Model to Disk...")
    saved_models_dir = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "06_Saved_Models"
    saved_models_dir.mkdir(parents=True, exist_ok=True)

    model_file = saved_models_dir / "logistic_regression.pkl"
    joblib.dump(model, model_file)

    # Verify saved file exists and can be loaded back
    if not model_file.exists():
        raise FileNotFoundError(f"Model file was not created: {model_file}")

    file_size_bytes = model_file.stat().st_size
    loaded_model = joblib.load(model_file)

    # Integrity verification
    assert loaded_model.n_iter_[0] == model.n_iter_[0], "Loaded model verification failed!"
    assert np.array_equal(loaded_model.classes_, model.classes_), "Classes mismatch on loaded model!"

    print(f"   • Model Saved At:    {model_file}")
    print(f"   • Model File Size:   {file_size_bytes:,} bytes (~{file_size_bytes / 1024:.2f} KB)")
    print(f"   • Load Verification: SUCCESS (Model reloaded and verified with joblib)")

    print("\n" + "=" * 75)
    print("SUCCESS: Logistic Regression model training and saving completed cleanly.")
    print("Test set remains untouched for independent model evaluation.")
    print("=" * 75 + "\n")

    return {
        "model": model,
        "model_file": model_file,
        "training_duration": training_duration,
        "iterations_used": iterations_used,
        "converged": converged,
        "classes": model.classes_,
        "feature_names": feature_names
    }


def main():
    dataset_path = PROJECT_ROOT / "05_Common_Project_Resources" / "Datasets" / "CreditCard.csv"
    try:
        train_logistic_regression(dataset_path)
    except Exception as err:
        print(f"\n[ERROR] Logistic Regression training failed: {err}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()

