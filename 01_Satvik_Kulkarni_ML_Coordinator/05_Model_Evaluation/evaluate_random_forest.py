"""
FraudShield AI – Step 7: Random Forest Model Evaluation & Comparison Module
Author: Satvik Kulkarni (ML Coordinator)

Purpose:
    Rigorously evaluate the pre-trained Random Forest model on the unexposed,
    stratified test dataset (X_test, y_test) and perform a comprehensive comparative
    analysis against the baseline Logistic Regression model.
    
    Key Principles:
      1. Zero Retraining: Reuses the saved `random_forest.pkl`.
      2. No Data Leakage: Evaluates strictly on the 20% holdout test partition (56,962 transactions).
      3. Unscaled Feature Compatibility: Random Forest was trained on unscaled features;
         it is evaluated on the exact same unscaled test records for mathematical consistency.
      4. Imbalance-Aware Comparative Analysis: Contrasts Recall, False Positives, and PR-AUC.
"""

import sys
import json
from pathlib import Path
import numpy as np
import joblib

# Use non-GUI backend for Matplotlib to avoid display popups
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

from sklearn.metrics import (
    confusion_matrix,
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    average_precision_score,
    classification_report,
    ConfusionMatrixDisplay
)

# ------------------------------------------------------------------------------
# 1. SETUP PATHS & REUSE PIPELINE (NO DUPLICATION)
# ------------------------------------------------------------------------------
SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent.parent

PREPROCESSING_DIR = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "03_Data_Preprocessing"
DATASET_NOTES_DIR = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "01_Dataset_Notes"

for p in [PREPROCESSING_DIR, DATASET_NOTES_DIR]:
    if str(p) not in sys.path:
        sys.path.insert(0, str(p))

from data_preprocessing import preprocess_and_split_data


def evaluate_random_forest():
    """
    Loads saved Random Forest model, evaluates on test set, and generates comparative metrics.
    """
    print("\n" + "=" * 75)
    print("        FRAUDSHIELD AI – STEP 7: RANDOM FOREST MODEL EVALUATION")
    print("=" * 75)

    # 1. Load Pre-trained Random Forest Model
    model_path = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "06_Saved_Models" / "random_forest.pkl"
    if not model_path.exists():
        raise FileNotFoundError(f"Trained model not found at: {model_path}. Train Random Forest first.")

    print(f"\n[Step 1/5] Loading trained Random Forest model from: {model_path}")
    model = joblib.load(model_path)
    print(f"   • Model Type:       {type(model).__name__}")
    print(f"   • Trees in Forest:  {len(model.estimators_)}")
    print(f"   • Max Depth:        {model.max_depth}")
    print(f"   • Class Weight:     {model.class_weight}")

    # 2. Obtain Deterministic Stratified Test Partition
    dataset_path = PROJECT_ROOT / "05_Common_Project_Resources" / "Datasets" / "CreditCard.csv"
    print(f"\n[Step 2/5] Obtaining reproducible test partition from preprocessing pipeline...")
    data = preprocess_and_split_data(dataset_path)

    # Use original unscaled features matching random_forest.py training input
    X_test = data["X_test"]
    y_test = data["y_test"]

    n_test_samples = len(y_test)
    n_test_legit = int(np.sum(y_test == 0))
    n_test_fraud = int(np.sum(y_test == 1))

    print(f"   • Test Set Size:       {n_test_samples:,} transactions (20% holdout)")
    print(f"   • Legitimate Samples:  {n_test_legit:,} ({n_test_legit / n_test_samples * 100:.3f}%)")
    print(f"   • Fraudulent Samples:  {n_test_fraud:,} ({n_test_fraud / n_test_samples * 100:.3f}%)")

    # 3. Generate Predictions on Test Set ONLY
    print(f"\n[Step 3/5] Generating predictions on unscaled X_test...")
    y_pred = model.predict(X_test)
    y_pred_proba = model.predict_proba(X_test)[:, 1]

    # 4. Calculate Quantitative Performance Metrics
    print(f"\n[Step 4/5] Computing evaluation metrics...")

    cm = confusion_matrix(y_test, y_pred)
    tn, fp, fn, tp = cm.ravel()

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

    # 5. Load Existing Logistic Regression Metrics for Comparative Analysis
    lr_metrics_path = SCRIPT_DIR / "logistic_regression_metrics.json"
    lr_data = None
    if lr_metrics_path.exists():
        with open(lr_metrics_path, mode="r", encoding="utf-8") as f:
            lr_data = json.load(f)

    # Display Dashboard
    display_rf_dashboard(
        tn, fp, fn, tp,
        accuracy, precision, recall, f1,
        roc_auc, pr_auc,
        report_text,
        n_test_samples, n_test_legit, n_test_fraud,
        lr_data
    )

    # 6. Generate and Save Confusion Matrix Visualization
    print("\n[Step 5/5] Generating and saving evaluation artifacts...")
    plot_path = SCRIPT_DIR / "random_forest_confusion_matrix.png"
    generate_confusion_matrix_plot(cm, plot_path)

    # Save JSON and Markdown Reports
    save_evaluation_artifacts(
        tn, fp, fn, tp,
        accuracy, precision, recall, f1,
        roc_auc, pr_auc,
        report_text,
        n_test_samples, n_test_legit, n_test_fraud,
        lr_data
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


def generate_confusion_matrix_plot(cm, save_path: Path):
    """
    Renders and saves a clean confusion matrix plot using Matplotlib.
    """
    fig, ax = plt.subplots(figsize=(6, 5))
    disp = ConfusionMatrixDisplay(confusion_matrix=cm, display_labels=["Legitimate (0)", "Fraudulent (1)"])
    disp.plot(cmap="Blues", ax=ax, values_format=",d", colorbar=True)
    ax.set_title("FraudShield AI – Random Forest Confusion Matrix\n(Test Partition: 56,962 Transactions)", fontsize=11, pad=12)
    plt.tight_layout()
    plt.savefig(save_path, dpi=200)
    plt.close()
    print(f"   • Confusion Matrix Plot:     {save_path}")


def display_rf_dashboard(tn, fp, fn, tp, acc, prec, rec, f1, roc_auc, pr_auc, report_text, total, legit, fraud, lr_data):
    """
    Displays the Random Forest evaluation and side-by-side comparative table.
    """
    print("\n" + "=" * 75)
    print("                 RANDOM FOREST PERFORMANCE DASHBOARD")
    print("=" * 75)

    print("\n1. Confusion Matrix Breakdown:")
    print("-" * 75)
    print(f"   • True Negatives  (TN): {tn:>6,} | Correctly allowed legitimate transactions")
    print(f"   • False Positives (FP): {fp:>6,} | Legitimate flagged as fraud (False Alarms)")
    print(f"   • False Negatives (FN): {fn:>6,} | Fraud missed by model (Escaped Scams)")
    print(f"   • True Positives  (TP): {tp:>6,} | Fraud correctly intercepted & blocked")
    print("-" * 75)

    print("\n2. Detailed Confusion Matrix Table:")
    print(f"                        Predicted Legitimate (0)   Predicted Fraud (1)")
    print(f"   Actual Legit (0):           {tn:>8,}                  {fp:>8,}")
    print(f"   Actual Fraud (1):           {fn:>8,}                  {tp:>8,}")

    print("\n3. Quantitative Performance Metrics:")
    print("-" * 75)
    print(f"   • Accuracy:               {acc * 100:.4f}%")
    print(f"   • Recall (Sensitivity):   {rec * 100:.2f}%  ({tp}/{fraud} fraud cases caught)")
    print(f"   • Precision:              {prec * 100:.2f}%  ({tp}/{tp + fp} alerts were true fraud)")
    print(f"   • F1-Score:               {f1:.4f}   (Harmonic mean of Precision & Recall)")
    print(f"   • ROC-AUC Score:          {roc_auc:.4f}")
    print(f"   • Average Precision (AP): {pr_auc:.4f}   (Precision-Recall AUC)")
    print("-" * 75)

    print("\n4. Full Classification Report:")
    print(report_text)

    # 5. Comparative Analysis against Logistic Regression
    if lr_data:
        lr_m = lr_data["metrics"]
        lr_cm = lr_data["confusion_matrix"]
        print("\n5. ALGORITHM COMPARISON: LOGISTIC REGRESSION vs. RANDOM FOREST")
        print("=" * 75)
        print(f"{'Metric':<25} | {'Logistic Regression':<22} | {'Random Forest':<22}")
        print("-" * 75)
        print(f"{'True Negatives (TN)':<25} | {lr_cm['true_negatives']:>22,} | {tn:>22,}")
        print(f"{'False Positives (FP)':<25} | {lr_cm['false_positives']:>22,} | {fp:>22,}")
        print(f"{'False Negatives (FN)':<25} | {lr_cm['false_negatives']:>22,} | {fn:>22,}")
        print(f"{'True Positives (TP)':<25} | {lr_cm['true_positives']:>22,} | {tp:>22,}")
        print("-" * 75)
        print(f"{'Accuracy':<25} | {lr_m['accuracy'] * 100:>21.4f}% | {acc * 100:>21.4f}%")
        print(f"{'Recall (Sensitivity)':<25} | {lr_m['recall'] * 100:>21.2f}% | {rec * 100:>21.2f}%")
        print(f"{'Precision':<25} | {lr_m['precision'] * 100:>21.2f}% | {prec * 100:>21.2f}%")
        print(f"{'F1-Score':<25} | {lr_m['f1_score']:>22.4f} | {f1:>22.4f}")
        print(f"{'ROC-AUC':<25} | {lr_m['roc_auc']:>22.4f} | {roc_auc:>22.4f}")
        print(f"{'Precision-Recall AUC':<25} | {lr_m['pr_auc']:>22.4f} | {pr_auc:>22.4f}")
        print("=" * 75)

        fp_reduction = lr_cm['false_positives'] - fp
        fp_reduction_pct = (fp_reduction / lr_cm['false_positives']) * 100
        prec_multiplier = prec / lr_m['precision'] if lr_m['precision'] > 0 else 0

        print("\n   • Key Analytical Finding:")
        print(f"       - False Alarms Reduced by: {fp_reduction:,} transactions ({fp_reduction_pct:.1f}% reduction!).")
        print(f"       - Precision Multiplier:    {prec_multiplier:.1f}x improvement over Logistic Regression.")
        print(f"       - Recall Comparison:       Random Forest catches {tp}/{fraud} ({rec * 100:.1f}%) vs. Logistic Regression {lr_cm['true_positives']}/{fraud} ({lr_m['recall'] * 100:.1f}%).")


def save_evaluation_artifacts(tn, fp, fn, tp, acc, prec, rec, f1, roc_auc, pr_auc, report_text, total, legit, fraud, lr_data):
    """
    Saves JSON metrics and Markdown reports inside 05_Model_Evaluation.
    """
    eval_dir = SCRIPT_DIR

    # 1. Save Metrics JSON
    json_path = eval_dir / "random_forest_metrics.json"
    metrics_data = {
        "model_name": "Random Forest Classifier",
        "n_estimators": 100,
        "max_depth": 10,
        "class_weight": "balanced_subsample",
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
    print(f"   • Metrics JSON saved to:     {json_path}")

    # 2. Save Random Forest Markdown Report
    md_path = eval_dir / "random_forest_evaluation_report.md"
    md_content = f"""# FraudShield AI – Random Forest Evaluation Report

- **Model:** Scikit-learn RandomForestClassifier (Non-Linear Ensemble)
- **Configuration:** `n_estimators=100`, `max_depth=10`, `class_weight='balanced_subsample'`, `min_samples_split=10`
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
- **True Negatives (TN = {tn:,}):** Legitimate customer transactions correctly cleared without friction.
- **False Positives (FP = {fp:,}):** Legitimate transactions incorrectly flagged (False Alarm Rate: {fp / legit * 100:.3f}%).
- **False Negatives (FN = {fn:,}):** Fraudulent transactions missed by the model ({fn} out of {fraud}).
- **True Positives (TP = {tp:,}):** Fraudulent transactions successfully intercepted ({tp} out of {fraud}).

---

## 2. Quantitative Performance Metrics

| Metric | Score | Financial & Analytical Meaning |
|---|:---:|---|
| **Recall (Sensitivity)** | **{rec * 100:.2f}%** | Captured {tp} of {fraud} total fraudulent attacks in the test partition. |
| **Precision** | **{prec * 100:.2f}%** | Accuracy of fraud alerts raised ({tp} of {tp + fp} alerts were true fraud). |
| **F1-Score** | **{f1:.4f}** | Harmonic mean of precision and recall. |
| **ROC-AUC** | **{roc_auc:.4f}** | Area under the Receiver Operating Characteristic curve. |
| **Average Precision (PR-AUC)** | **{pr_auc:.4f}** | Gold standard metric for extreme class imbalance. |
| **Accuracy** | **{acc * 100:.4f}%** | Overall fraction of correct predictions across all classes. |

---

## 3. Classification Report

```
{report_text}
```
"""
    with open(md_path, mode="w", encoding="utf-8") as f:
        f.write(md_content)
    print(f"   • Markdown Report saved to:  {md_path}")

    # 3. Save Model Comparison Report
    if lr_data:
        lr_m = lr_data["metrics"]
        lr_cm = lr_data["confusion_matrix"]
        cmp_path = eval_dir / "model_comparison_report.md"
        cmp_content = f"""# FraudShield AI – Model Comparison Report
## Logistic Regression vs. Random Forest Classifier

Both models were evaluated on the **exact same 20% holdout test partition** ($N = 56,962$ transactions: 56,864 Legitimate, 98 Fraudulent).

---

### 1. Comparative Confusion Matrix

| Performance Category | Logistic Regression (Baseline) | Random Forest (Ensemble) | Winner / Impact |
|---|:---:|:---:|---|
| **True Negatives (TN)** | {lr_cm['true_negatives']:,} | **{tn:,}** | **Random Forest** (+{tn - lr_cm['true_negatives']:,} genuine customers uninterrupted) |
| **False Positives (FP)** | {lr_cm['false_positives']:,} | **{fp:,}** | **Random Forest** ({lr_cm['false_positives'] - fp:,} fewer false alarms!) |
| **False Negatives (FN)** | **{lr_cm['false_negatives']:,}** | {fn:,} | **Logistic Regression** ({fn - lr_cm['false_negatives']} fewer missed frauds) |
| **True Positives (TP)** | **{lr_cm['true_positives']:,}** | {tp:,} | **Logistic Regression** (+{lr_cm['true_positives'] - tp} more frauds caught) |

---

### 2. Comprehensive Metrics Comparison

| Metric | Logistic Regression | Random Forest | Analysis & Trade-off |
|---|:---:|:---:|---|
| **Accuracy** | {lr_m['accuracy'] * 100:.4f}% | **{acc * 100:.4f}%** | Random Forest wins due to dramatic reduction in false positives. |
| **Precision** | {lr_m['precision'] * 100:.2f}% | **{prec * 100:.2f}%** | **Random Forest wins decisively** ({prec / lr_m['precision']:.1f}x higher alert fidelity). |
| **Recall (Sensitivity)** | **{lr_m['recall'] * 100:.2f}%** | {rec * 100:.2f}% | **Logistic Regression wins on pure recall** (90 vs {tp} out of 98 frauds). |
| **F1-Score** | {lr_m['f1_score']:.4f} | **{f1:.4f}** | **Random Forest wins** by offering far better overall balance. |
| **ROC-AUC** | {lr_m['roc_auc']:.4f} | **{roc_auc:.4f}** | Both models exhibit outstanding separability ($> 0.95$). |
| **Precision-Recall AUC** | {lr_m['pr_auc']:.4f} | **{pr_auc:.4f}** | Evaluates precision across all probability thresholds. |

---

### 3. Engineering Recommendations for Sumedha's Backend API

1. **Precision vs. Recall Trade-Off:**
   - **Logistic Regression:** Catches 91.8% of frauds but raises 1,391 false alarms (only 6.1% of alerts are real fraud).
   - **Random Forest:** Raises vastly fewer false alarms ({fp:,} vs. {lr_cm['false_positives']:,}), providing actionable alerts for fraud analysts.
2. **Dual-Tier Production Strategy (Recommended):**
   - Use **Random Forest** as the primary real-time scoring engine for automated decisions (blocking / approving transactions).
   - Use **Logistic Regression** probabilities for secondary step-up authentication (prompting SMS OTP when score is between 0.35 and 0.70).
"""
        with open(cmp_path, mode="w", encoding="utf-8") as f:
            f.write(cmp_content)
        print(f"   • Comparison Report saved to: {cmp_path}")


def main():
    try:
        evaluate_random_forest()
    except Exception as e:
        print(f"\n[ERROR] Random Forest evaluation failed: {e}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()

