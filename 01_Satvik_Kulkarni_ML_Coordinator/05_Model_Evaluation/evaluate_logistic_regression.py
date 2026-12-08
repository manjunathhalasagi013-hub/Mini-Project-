"""
FraudShield AI – Step 5: Model Evaluation Module (Logistic Regression)
Author: Satvik Kulkarni (ML Coordinator)

Purpose:
    Rigorously evaluate the pre-trained Logistic Regression baseline model on the
    unexposed, stratified test dataset (X_test_scaled, y_test).
    
    Key Principles:
      1. Zero Retraining: Reuses the saved `logistic_regression.pkl` and `standard_scaler.pkl`.
      2. No Data Leakage: Evaluates purely on the 20% holdout test partition (56,962 transactions).
      3. Imbalance-Aware: Analyzes Recall, Precision, PR-AUC, and Confusion Matrix rather than
         deceptive raw accuracy alone.
"""

import sys
import json
from pathlib import Path
import numpy as np
import joblib
from sklearn.metrics import (
    confusion_matrix,
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    average_precision_score,
    classification_report
)

# ------------------------------------------------------------------------------
# 1. SETUP PATHS & REUSE PIPELINE (NO RETRAINING, NO DUPLICATION)
# ------------------------------------------------------------------------------
SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent.parent

FEATURE_SCALING_DIR = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "04_Feature_Scaling"
PREPROCESSING_DIR = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "03_Data_Preprocessing"
DATASET_NOTES_DIR = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "01_Dataset_Notes"

for p in [FEATURE_SCALING_DIR, PREPROCESSING_DIR, DATASET_NOTES_DIR]:
    if str(p) not in sys.path:
        sys.path.insert(0, str(p))

from feature_scaling import scale_features


def evaluate_logistic_regression():
    """
    Loads the saved model and evaluates performance on the test dataset.
    """
    print("\n" + "=" * 75)
    print("      FRAUDSHIELD AI – STEP 5: LOGISTIC REGRESSION EVALUATION")
    print("=" * 75)

    # 1. Load Pre-trained Model
    model_path = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "06_Saved_Models" / "logistic_regression.pkl"
    if not model_path.exists():
        raise FileNotFoundError(f"Trained model not found at: {model_path}. Run training first.")

    print(f"\n[Step 1/4] Loading trained model from: {model_path}")
    model = joblib.load(model_path)
    print(f"   • Model Type:       {type(model).__name__}")
    print(f"   • Hyperparameters:  class_weight={model.class_weight}, solver={model.solver}, max_iter={model.max_iter}")

    # 2. Obtain Test Partition using existing deterministic pipeline
    dataset_path = PROJECT_ROOT / "05_Common_Project_Resources" / "Datasets" / "CreditCard.csv"
    print(f"\n[Step 2/4] Obtaining reproducible test partition from pipeline...")
    data = scale_features(dataset_path)

    X_test_scaled = data["X_test_scaled"]
    y_test = data["y_test"]

    n_test_samples = len(y_test)
    n_test_legit = int(np.sum(y_test == 0))
    n_test_fraud = int(np.sum(y_test == 1))

    print(f"   • Test Set Size:       {n_test_samples:,} transactions (20% holdout)")
    print(f"   • Legitimate Samples:  {n_test_legit:,} ({n_test_legit / n_test_samples * 100:.3f}%)")
    print(f"   • Fraudulent Samples:  {n_test_fraud:,} ({n_test_fraud / n_test_samples * 100:.3f}%)")

    # 3. Generate Predictions on Test Set ONLY
    print(f"\n[Step 3/4] Generating predictions on X_test_scaled...")
    y_pred = model.predict(X_test_scaled)
    y_pred_proba = model.predict_proba(X_test_scaled)[:, 1]

    # 4. Calculate Comprehensive Evaluation Metrics
    print(f"\n[Step 4/4] Computing evaluation metrics...")

    # Confusion Matrix Breakdown
    cm = confusion_matrix(y_test, y_pred)
    tn, fp, fn, tp = cm.ravel()

    # Core Metrics
    accuracy = float(accuracy_score(y_test, y_pred))
    precision = float(precision_score(y_test, y_pred, zero_division=0))
    recall = float(recall_score(y_test, y_pred))
    f1 = float(f1_score(y_test, y_pred, zero_division=0))
    roc_auc = float(roc_auc_score(y_test, y_pred_proba))
    pr_auc = float(average_precision_score(y_test, y_pred_proba))

    report_text = classification_report(
        y_test,
        y_pred,
        digits=4,
        target_names=["Legitimate (0)", "Fraudulent (1)"]
    )

    # 5. Display Evaluation Dashboard
    display_evaluation_report(
        tn, fp, fn, tp,
        accuracy, precision, recall, f1,
        roc_auc, pr_auc,
        report_text,
        n_test_samples, n_test_legit, n_test_fraud
    )

    # 6. Save Results inside 05_Model_Evaluation
    save_evaluation_artifacts(
        tn, fp, fn, tp,
        accuracy, precision, recall, f1,
        roc_auc, pr_auc,
        report_text,
        n_test_samples, n_test_legit, n_test_fraud
    )

    return {
        "confusion_matrix": {"TN": int(tn), "FP": int(fp), "FN": int(fn), "TP": int(tp)},
        "accuracy": accuracy,
        "precision": precision,
        "recall": recall,
        "f1": f1,
        "roc_auc": roc_auc,
        "pr_auc": pr_auc
    }


def display_evaluation_report(tn, fp, fn, tp, acc, prec, rec, f1, roc_auc, pr_auc, report_text, total, legit, fraud):
    """
    Renders a clear, beginner-friendly summary of the evaluation metrics.
    """
    print("\n" + "=" * 75)
    print("                 LOGISTIC REGRESSION PERFORMANCE DASHBOARD")
    print("=" * 75)

    print("\n1. Confusion Matrix Breakdown:")
    print("-" * 75)
    print(f"   • True Negatives  (TN): {tn:>6,} | Correctly allowed legitimate transactions")
    print(f"   • False Positives (FP): {fp:>6,} | Legitimate flagged as fraud (False Alarms)")
    print(f"   • False Negatives (FN): {fn:>6,} | Fraud missed by model (Escaped Scams - DANGER!)")
    print(f"   • True Positives  (TP): {tp:>6,} | Fraud correctly intercepted & blocked")
    print("-" * 75)

    print("\n2. Detailed Confusion Matrix Table:")
    print(f"                        Predicted Legitimate (0)   Predicted Fraud (1)")
    print(f"   Actual Legit (0):           {tn:>8,}                  {fp:>8,}")
    print(f"   Actual Fraud (1):           {fn:>8,}                  {tp:>8,}")

    print("\n3. Quantitative Performance Metrics:")
    print("-" * 75)
    print(f"   • Accuracy:               {acc * 100:.4f}%  (Note: High due to majority class)")
    print(f"   • Recall (Sensitivity):   {rec * 100:.2f}%  ({tp}/{fraud} fraud cases caught)")
    print(f"   • Precision:              {prec * 100:.2f}%  ({tp}/{tp + fp} alerts were true fraud)")
    print(f"   • F1-Score:               {f1:.4f}   (Harmonic balance of Precision & Recall)")
    print(f"   • ROC-AUC Score:          {roc_auc:.4f}   (Separability across all thresholds)")
    print(f"   • Precision-Recall AUC:   {pr_auc:.4f}   (Gold standard metric for imbalanced data)")
    print("-" * 75)

    print("\n4. Full Classification Report:")
    print(report_text)

    print("5. Contextual Interpretation for Financial Scams:")
    print("-" * 75)
    print("   • Why Recall is Paramount:")
    print(f"     With Recall = {rec * 100:.1f}%, FraudShield AI catches {tp} out of {fraud} fraudulent")
    print(f"     transactions. Only {fn} scams escaped detection.")
    print("   • False Positives & Customer Friction:")
    print(f"     {fp} legitimate transactions out of {legit:,} were flagged for two-factor verification")
    print(f"     (False Alarm Rate = {fp / legit * 100:.2f}%). This is an acceptable operational trade-off")
    print("     for a baseline linear model with `class_weight='balanced'`.")
    print("=" * 75 + "\n")


def save_evaluation_artifacts(tn, fp, fn, tp, acc, prec, rec, f1, roc_auc, pr_auc, report_text, total, legit, fraud):
    """
    Saves JSON metrics and Markdown report inside 05_Model_Evaluation.
    """
    eval_dir = SCRIPT_DIR
    eval_dir.mkdir(parents=True, exist_ok=True)

    # 1. Save JSON
    json_path = eval_dir / "logistic_regression_metrics.json"
    metrics_data = {
        "model_name": "Logistic Regression",
        "class_weight": "balanced",
        "test_dataset_size": total,
        "test_legitimate_count": legit,
        "test_fraud_count": fraud,
        "confusion_matrix": {
            "true_negatives": int(tn),
            "false_positives": int(fp),
            "false_negatives": int(fn),
            "true_positives": int(tp)
        },
        "metrics": {
            "accuracy": round(acc, 6),
            "precision": round(prec, 6),
            "recall": round(rec, 6),
            "f1_score": round(f1, 6),
            "roc_auc": round(roc_auc, 6),
            "pr_auc": round(pr_auc, 6)
        }
    }
    with open(json_path, mode="w", encoding="utf-8") as f:
        json.dump(metrics_data, f, indent=4)

    # 2. Save Markdown Report
    md_path = eval_dir / "logistic_regression_evaluation_report.md"
    md_content = f"""# FraudShield AI – Logistic Regression Evaluation Report

- **Model:** Scikit-learn Logistic Regression (Baseline Classifier)
- **Configuration:** `class_weight='balanced'`, `solver='lbfgs'`, `max_iter=1000`
- **Evaluation Partition:** 20% Stratified Holdout Test Set ($N = {total:,}$)
- **Dataset Imbalance:** {legit:,} Legitimate (99.828%) vs. {fraud:,} Fraudulent (0.172%)

---

## 1. Confusion Matrix

| | Predicted Legitimate (0) | Predicted Fraudulent (1) | Total Actual |
|---|:---:|:---:|:---:|
| **Actual Legitimate (0)** | **{tn:,}** (TN) | **{fp:,}** (FP) | {legit:,} |
| **Actual Fraudulent (1)** | **{fn:,}** (FN) | **{tp:,}** (TP) | {fraud:,} |
| **Total Predicted** | {tn + fn:,} | {fp + tp:,} | {total:,} |

### Definitions & Impact:
- **True Negatives (TN = {tn:,}):** Legitimate transactions correctly passed without customer friction.
- **False Positives (FP = {fp:,}):** Legitimate transactions incorrectly flagged for verification (False Alarm Rate: {fp / legit * 100:.2f}%).
- **False Negatives (FN = {fn:,}):** Fraudulent transactions missed by the model (Direct financial loss).
- **True Positives (TP = {tp:,}):** Fraudulent transactions successfully intercepted and blocked.

---

## 2. Quantitative Performance Metrics

| Metric | Score | Financial & Analytical Meaning |
|---|:---:|---|
| **Recall (Sensitivity)** | **{rec * 100:.2f}%** | Percentage of actual frauds intercepted ({tp}/{fraud}). Critical metric for scam protection. |
| **Precision** | **{prec * 100:.2f}%** | Percentage of fraud alerts that were truly fraudulent ({tp}/{tp + fp}). |
| **F1-Score** | **{f1:.4f}** | Harmonic mean of precision and recall. |
| **ROC-AUC** | **{roc_auc:.4f}** | Area under the Receiver Operating Characteristic curve. |
| **Precision-Recall AUC** | **{pr_auc:.4f}** | Area under the Precision-Recall curve (the most reliable metric for extreme class imbalance). |
| **Accuracy** | **{acc * 100:.4f}%** | Overall fraction of correct predictions across all classes. |

---

## 3. Classification Report

```
{report_text}
```

---

## 4. Key Takeaways for Project Architecture

1. **High Fraud Catch Rate:** The balanced Logistic Regression model achieves an impressive **{rec * 100:.1f}% Recall**, successfully stopping {tp} out of {fraud} fraudulent transactions in the test set.
2. **Acceptable Trade-off:** The false positive count of {fp:,} out of {legit:,} legitimate transactions ({fp / legit * 100:.2f}%) demonstrates the expected trade-off when using inverse-frequency class weighting on a linear model.
3. **Next Step Opportunity:** Non-linear ensemble models like **Random Forest** will be tested in Step 6 to see if we can maintain this high recall while significantly reducing false positives.
"""
    with open(md_path, mode="w", encoding="utf-8") as f:
        f.write(md_content)

    print(f"   • Metrics JSON saved to:     {json_path}")
    print(f"   • Markdown Report saved to:  {md_path}")


def main():
    try:
        evaluate_logistic_regression()
    except Exception as e:
        print(f"\n[ERROR] Evaluation failed: {e}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()

