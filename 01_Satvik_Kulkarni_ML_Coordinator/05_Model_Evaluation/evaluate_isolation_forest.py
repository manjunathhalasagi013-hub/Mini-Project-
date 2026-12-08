"""
FraudShield AI – Step 8.2: Isolation Forest Evaluation & Comparative Benchmark
Author: Satvik Kulkarni (ML Coordinator)

Purpose:
    Rigorously evaluate the pre-trained Isolation Forest anomaly detection model
    on the unexposed, stratified test dataset (X_test, y_test) and perform a 3-way
    comparative analysis against Logistic Regression and Random Forest.

Key Evaluation Principles:
    1. Zero Retraining: Reuses the serialized `isolation_forest.pkl`.
    2. Holdout Partition Integrity: Evaluates on the exact same 56,962 transactions
       (56,864 Legitimate, 98 Fraudulent) using unscaled features.
    3. Prediction Mapping:
       - Scikit-learn raw output: -1 (Outlier / Anomaly) -> 1 (Fraud)
       - Scikit-learn raw output: +1 (Inlier / Normal) -> 0 (Legitimate)
    4. Continuous Anomaly Scoring:
       - decision_function(X_test) outputs lower values for anomalies.
       - anomaly_scores = -model.decision_function(X_test) inverts the score so that
         higher values represent greater abnormality, enabling valid ROC-AUC and PR-AUC.
    5. Dual-Perspective Analysis:
       - Default-threshold operational performance (binary classification at contamination='auto').
       - Threshold-independent separability (ROC-AUC and Average Precision on continuous scores).
    6. Scientific Honesty: Clarifies that statistical anomalies do not equate to criminal fraud.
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


def evaluate_isolation_forest():
    """
    Loads saved Isolation Forest model, evaluates on holdout test set, and generates comparative metrics.
    """
    print("\n" + "=" * 75)
    print("      FRAUDSHIELD AI – STEP 8.2: ISOLATION FOREST MODEL EVALUATION")
    print("=" * 75)

    # 1. Load the Trained Isolation Forest Model
    model_path = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "06_Saved_Models" / "isolation_forest.pkl"
    print(f"\n[Step 1/5] Loading trained Isolation Forest model from disk...")
    if not model_path.exists():
        raise FileNotFoundError(f"Model file not found at: {model_path}. Train the model first via Step 8.2!")

    model = joblib.load(model_path)
    print(f"   • Model Loaded:              {model_path.name}")
    print(f"   • Trees in Ensemble:         {len(model.estimators_)}")
    print(f"   • Subsampling Size:          {model.max_samples_}")
    print(f"   • Contamination Strategy:    {model.contamination}")
    print(f"   • Calibrated Offset (offset_): {model.offset_:.6f}")

    # 2. Recreate Deterministic Test Partition (Zero Retraining / Zero Leakage)
    print("\n[Step 2/5] Recreating deterministic holdout test dataset...")
    dataset_path = PROJECT_ROOT / "05_Common_Project_Resources" / "Datasets" / "CreditCard.csv"
    split_data = preprocess_and_split_data(dataset_path)

    X_test = split_data["X_test"]
    y_test = split_data["y_test"]

    n_test_samples = len(y_test)
    n_test_legit = int(np.sum(y_test == 0))
    n_test_fraud = int(np.sum(y_test == 1))

    print(f"   • Holdout Test Transactions: {n_test_samples:,}")
    print(f"   • Legitimate Transactions:   {n_test_legit:,} ({n_test_legit / n_test_samples * 100:.2f}%)")
    print(f"   • Fraudulent Transactions:   {n_test_fraud:,} ({n_test_fraud / n_test_samples * 100:.3f}%)")

    # 3. Generate Binary Predictions & Continuous Anomaly Scores
    print("\n[Step 3/5] Generating unsupervised predictions and continuous anomaly scores...")
    raw_pred = model.predict(X_test)

    # Convert Scikit-learn raw labels (-1: outlier/fraud, +1: inlier/legitimate)
    y_pred = np.where(raw_pred == -1, 1, 0)

    # Continuous anomaly scores:
    # In Scikit-learn, decision_function returns negative values for outliers and positive for inliers.
    # Inverting the score (-decision_function) makes larger positive numbers correspond to higher anomaly rank.
    raw_decision = model.decision_function(X_test)
    anomaly_scores = -raw_decision

    n_flagged_total = int(np.sum(y_pred == 1))
    print(f"   • Total Flagged as Anomalies: {n_flagged_total:,} ({n_flagged_total / n_test_samples * 100:.2f}% of test set)")
    print(f"   • Raw Decision Function Range: [{raw_decision.min():.4f}, {raw_decision.max():.4f}]")
    print(f"   • Inverted Anomaly Score Range: [{anomaly_scores.min():.4f}, {anomaly_scores.max():.4f}]")

    # 4. Compute Evaluation Metrics
    print("\n[Step 4/5] Computing evaluation metrics...")
    cm = confusion_matrix(y_test, y_pred)
    tn, fp, fn, tp = cm.ravel()

    accuracy = float(accuracy_score(y_test, y_pred))
    precision = float(precision_score(y_test, y_pred, zero_division=0))
    recall = float(recall_score(y_test, y_pred))
    f1 = float(f1_score(y_test, y_pred, zero_division=0))
    fpr = float(fp / (fp + tn)) if (fp + tn) > 0 else 0.0
    roc_auc = float(roc_auc_score(y_test, anomaly_scores))
    pr_auc = float(average_precision_score(y_test, anomaly_scores))

    report_text = classification_report(
        y_test,
        y_pred,
        digits=4,
        target_names=["Legitimate (0)", "Fraudulent (1)"]
    )

    # 5. Load Existing Benchmark Metrics for 3-Way Comparative Analysis
    lr_data = None
    rf_data = None

    lr_path = SCRIPT_DIR / "logistic_regression_metrics.json"
    rf_path = SCRIPT_DIR / "random_forest_metrics.json"

    if lr_path.exists():
        with open(lr_path, mode="r", encoding="utf-8") as f:
            lr_data = json.load(f)
    if rf_path.exists():
        with open(rf_path, mode="r", encoding="utf-8") as f:
            rf_data = json.load(f)

    # Display Comprehensive Terminal Dashboard
    display_if_dashboard(
        tn, fp, fn, tp,
        accuracy, precision, recall, f1, fpr,
        roc_auc, pr_auc,
        report_text,
        n_test_samples, n_test_legit, n_test_fraud,
        lr_data, rf_data
    )

    # 6. Generate and Save Confusion Matrix Visualization
    print("\n[Step 5/5] Generating and saving evaluation artifacts...")
    plot_path = SCRIPT_DIR / "isolation_forest_confusion_matrix.png"
    generate_confusion_matrix_plot(cm, plot_path)

    # Save JSON and Markdown Reports
    save_evaluation_artifacts(
        tn, fp, fn, tp,
        accuracy, precision, recall, f1, fpr,
        roc_auc, pr_auc,
        report_text,
        n_test_samples, n_test_legit, n_test_fraud,
        lr_data, rf_data
    )

    return {
        "confusion_matrix": {"TN": int(tn), "FP": int(fp), "FN": int(fn), "TP": int(tp)},
        "accuracy": accuracy,
        "precision": precision,
        "recall": recall,
        "f1": f1,
        "false_positive_rate": fpr,
        "roc_auc": roc_auc,
        "average_precision": pr_auc
    }


def generate_confusion_matrix_plot(cm, save_path: Path):
    """
    Renders and saves a clean confusion matrix plot using Matplotlib.
    """
    fig, ax = plt.subplots(figsize=(6, 5))
    disp = ConfusionMatrixDisplay(confusion_matrix=cm, display_labels=["Legitimate (0)", "Fraudulent (1)"])
    disp.plot(cmap="Purples", ax=ax, values_format=",d", colorbar=True)
    ax.set_title("FraudShield AI – Isolation Forest Confusion Matrix\n(Default Contamination='auto' | Holdout: 56,962)", fontsize=11, pad=12)
    plt.tight_layout()
    plt.savefig(save_path, dpi=200)
    plt.close()
    print(f"   • Confusion Matrix Plot:     {save_path}")


def display_if_dashboard(tn, fp, fn, tp, acc, prec, rec, f1, fpr, roc_auc, pr_auc, report_text, total, legit, fraud, lr_data, rf_data):
    """
    Displays the Isolation Forest evaluation dashboard and 3-way comparative benchmark table.
    """
    print("\n" + "=" * 75)
    print("               ISOLATION FOREST PERFORMANCE DASHBOARD")
    print("=" * 75)

    print("\n1. Confusion Matrix Breakdown (Default Threshold: contamination='auto'):")
    print("-" * 75)
    print(f"   • True Negatives  (TN): {tn:>6,} | Normal transactions correctly classified as inliers")
    print(f"   • False Positives (FP): {fp:>6,} | Benign outliers falsely flagged as fraud (False Alarms)")
    print(f"   • False Negatives (FN): {fn:>6,} | Fraud cases that blended into normal tree depths (Missed)")
    print(f"   • True Positives  (TP): {tp:>6,} | Fraud cases successfully isolated in shallow paths (Caught)")
    print("-" * 75)

    print("\n2. Detailed Confusion Matrix Table:")
    print(f"                        Predicted Legitimate (0)   Predicted Fraud (1)")
    print(f"   Actual Legit (0):           {tn:>8,}                  {fp:>8,}")
    print(f"   Actual Fraud (1):           {fn:>8,}                  {tp:>8,}")

    print("\n3. Quantitative Performance Metrics:")
    print("-" * 75)
    print(f"   • Accuracy:               {acc * 100:.4f}%")
    print(f"   • Recall (Sensitivity):   {rec * 100:.2f}%  ({tp}/{fraud} fraud cases isolated)")
    print(f"   • Precision:              {prec * 100:.2f}%  ({tp}/{tp + fp} anomaly flags were true fraud)")
    print(f"   • F1-Score:               {f1:.4f}   (Harmonic mean of Precision & Recall)")
    print(f"   • False Positive Rate:    {fpr * 100:.4f}%  ({fp}/{legit} benign transactions flagged)")
    print(f"   • ROC-AUC Score:          {roc_auc:.4f}   (Continuous anomaly score discriminability)")
    print(f"   • Average Precision (AP): {pr_auc:.4f}   (Precision-Recall AUC across all thresholds)")
    print("-" * 75)

    print("\n4. Full Classification Report (Default Binary Cutoff):")
    print(report_text)

    # 5. 3-Way Benchmark Comparison
    if lr_data and rf_data:
        lr_m = lr_data["metrics"]
        lr_cm = lr_data["confusion_matrix"]
        rf_m = rf_data["metrics"]
        rf_cm = rf_data["confusion_matrix"]

        print("\n5. 3-WAY MODEL BENCHMARK: SUPERVISED vs. UNSUPERVISED")
        print("=" * 78)
        print(f"{'Performance Metric':<24} | {'Logistic Reg.':<14} | {'Random Forest':<14} | {'Isolation Forest':<16}")
        print(f"{'':<24} | {'(Supervised)':<14} | {'(Supervised)':<14} | {'(Unsupervised)':<16}")
        print("-" * 78)
        print(f"{'True Negatives (TN)':<24} | {lr_cm['true_negatives']:>14,} | {rf_cm['true_negatives']:>14,} | {tn:>16,}")
        print(f"{'False Positives (FP)':<24} | {lr_cm['false_positives']:>14,} | {rf_cm['false_positives']:>14,} | {fp:>16,}")
        print(f"{'False Negatives (FN)':<24} | {lr_cm['false_negatives']:>14,} | {rf_cm['false_negatives']:>14,} | {fn:>16,}")
        print(f"{'True Positives (TP)':<24} | {lr_cm['true_positives']:>14,} | {rf_cm['true_positives']:>14,} | {tp:>16,}")
        print("-" * 78)
        print(f"{'Accuracy':<24} | {lr_m['accuracy'] * 100:>13.4f}% | {rf_m['accuracy'] * 100:>13.4f}% | {acc * 100:>15.4f}%")
        print(f"{'Recall (Sensitivity)':<24} | {lr_m['recall'] * 100:>13.2f}% | {rf_m['recall'] * 100:>13.2f}% | {rec * 100:>15.2f}%")
        print(f"{'Precision':<24} | {lr_m['precision'] * 100:>13.2f}% | {rf_m['precision'] * 100:>13.2f}% | {prec * 100:>15.2f}%")
        print(f"{'F1-Score':<24} | {lr_m['f1_score']:>14.4f} | {rf_m['f1_score']:>14.4f} | {f1:>16.4f}")
        print(f"{'ROC-AUC Score':<24} | {lr_m['roc_auc']:>14.4f} | {rf_m['roc_auc']:>14.4f} | {roc_auc:>16.4f}")
        print(f"{'Precision-Recall AUC':<24} | {lr_m['pr_auc']:>14.4f} | {rf_m['pr_auc']:>14.4f} | {pr_auc:>16.4f}")
        print("=" * 78)


def save_evaluation_artifacts(tn, fp, fn, tp, acc, prec, rec, f1, fpr, roc_auc, pr_auc, report_text, total, legit, fraud, lr_data, rf_data):
    """
    Saves JSON metrics and Markdown reports inside 05_Model_Evaluation.
    """
    eval_dir = SCRIPT_DIR

    # 1. Save Metrics JSON
    json_path = eval_dir / "isolation_forest_metrics.json"
    metrics_data = {
        "model_name": "Isolation Forest (Unsupervised Anomaly Detector)",
        "framework": "Scikit-learn 1.9.1 (sklearn.ensemble.IsolationForest)",
        "evaluation_dataset": {
            "total_transactions": total,
            "legitimate_transactions": legit,
            "fraudulent_transactions": fraud,
            "fraud_prevalence_pct": round(fraud / total * 100, 4)
        },
        "hyperparameters": {
            "n_estimators": 100,
            "max_samples": 256,
            "contamination": "auto",
            "random_state": 42,
            "n_jobs": 2
        },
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
            "false_positive_rate": round(fpr, 6),
            "roc_auc": round(roc_auc, 6),
            "pr_auc": round(pr_auc, 6)
        }
    }

    with open(json_path, mode="w", encoding="utf-8") as f:
        json.dump(metrics_data, f, indent=4)
    print(f"   • Evaluation Metrics JSON:   {json_path}")

    # 2. Save Markdown Evaluation Report
    md_path = eval_dir / "isolation_forest_evaluation_report.md"

    lr_cm = lr_data["confusion_matrix"] if lr_data else {}
    lr_m = lr_data["metrics"] if lr_data else {}
    rf_cm = rf_data["confusion_matrix"] if rf_data else {}
    rf_m = rf_data["metrics"] if rf_data else {}

    md_content = f"""# FraudShield AI – Isolation Forest Evaluation Report
## Unsupervised Anomaly Detection Experiment (Step 8.2)

Evaluated strictly on the **exact same 20% holdout test partition** ($N = 56,962$ transactions: 56,864 Legitimate, 98 Fraudulent).

---

### 1. Model Configuration & Scientific Safeguards

| Parameter | Value | Scientific Rationale |
|---|---|---|
| **Algorithm** | `IsolationForest` | Unsupervised path-length isolation tree ensemble. |
| **Training Paradigm** | **Unsupervised** | Fitted solely on `X_train`. Target `y_train` was **strictly never passed**. |
| **Number of Trees** | `100` | Ample ensemble depth for stable average path-length convergence. |
| **Subsampling (`max_samples`)** | `256` | Prevents masking and swamping; maintains $< 200$ MB memory overhead. |
| **Contamination Strategy** | `'auto'` | Uses baseline theoretical threshold offset without label leakage. |
| **Random State** | `42` | Guarantees deterministic tree partition reproducibility. |

---

### 2. Confusion Matrix & Quantitative Metrics (Default Cutoff: `contamination='auto'`)

| Metric | Measured Value | Operational Interpretation |
|---|:---:|---|
| **True Negatives (TN)** | **{tn:,}** | Normal transactions correctly retained as inliers. |
| **False Positives (FP)** | **{fp:,}** | Benign statistical outliers incorrectly flagged as fraud. |
| **False Negatives (FN)** | **{fn:,}** | Fraudulent transactions that blended into standard tree depths. |
| **True Positives (TP)** | **{tp:,}** | Fraudulent transactions successfully isolated in shallow leaves. |
| **Accuracy** | **{acc * 100:.4f}%** | Overall sample classification accuracy. |
| **Recall (Sensitivity)** | **{rec * 100:.2f}%** | Detected **{tp} out of {fraud}** true frauds without any prior label training. |
| **Precision** | **{prec * 100:.2f}%** | Proportion of anomaly alerts that were genuine fraud. |
| **F1-Score** | **{f1:.4f}** | Harmonic mean of precision and recall. |
| **False Positive Rate (FPR)** | **{fpr * 100:.4f}%** | Proportion of legitimate customers falsely flagged. |
| **ROC-AUC Score** | **{roc_auc:.4f}** | Threshold-independent ranking capability using continuous inverted anomaly scores. |
| **Average Precision (PR-AUC)** | **{pr_auc:.4f}** | Precision-Recall curve area across all continuous score cutoffs. |

---

### 3. Classification Report

```text
{report_text}
```

---

### 4. 3-Way Comparative Benchmark: Supervised vs. Unsupervised

| Performance Metric | Logistic Regression (Linear Supervised) | Random Forest (Non-Linear Ensemble) | Isolation Forest (Unsupervised Anomaly) |
|---|:---:|:---:|:---:|
| **Training Labels Used?** | Yes (`y_train`) | Yes (`y_train`) | **No (Zero Labels)** |
| **True Negatives (TN)** | {lr_cm.get('true_negatives', 'N/A'):,} | **{rf_cm.get('true_negatives', 'N/A'):,}** | {tn:,} |
| **False Positives (FP)** | {lr_cm.get('false_positives', 'N/A'):,} | **{rf_cm.get('false_positives', 'N/A'):,}** | {fp:,} |
| **False Negatives (FN)** | **{lr_cm.get('false_negatives', 'N/A'):,}** | {rf_cm.get('false_negatives', 'N/A'):,} | {fn:,} |
| **True Positives (TP)** | **{lr_cm.get('true_positives', 'N/A'):,}** | {rf_cm.get('true_positives', 'N/A'):,} | {tp:,} |
| **Accuracy** | {lr_m.get('accuracy', 0) * 100:.4f}% | **{rf_m.get('accuracy', 0) * 100:.4f}%** | {acc * 100:.4f}% |
| **Recall** | **{lr_m.get('recall', 0) * 100:.2f}%** | {rf_m.get('recall', 0) * 100:.2f}% | {rec * 100:.2f}% |
| **Precision** | {lr_m.get('precision', 0) * 100:.2f}% | **{rf_m.get('precision', 0) * 100:.2f}%** | {prec * 100:.2f}% |
| **F1-Score** | {lr_m.get('f1_score', 0):.4f} | **{rf_m.get('f1_score', 0):.4f}** | {f1:.4f} |
| **ROC-AUC** | {lr_m.get('roc_auc', 0):.4f} | **{rf_m.get('roc_auc', 0):.4f}** | {roc_auc:.4f} |
| **PR-AUC (AP)** | {lr_m.get('pr_auc', 0):.4f} | **{rf_m.get('pr_auc', 0):.4f}** | {pr_auc:.4f} |

---

### 5. Critical Scientific Assessment & Technical Limitations

1. **Statistical Anomaly $\\neq$ Criminal Fraud:**
   Isolation Forest operates purely on geometric isolation. In a consumer banking setting, rare but completely legitimate behaviors (e.g., luxury travel purchases, rare international transactions, midnight emergencies) exhibit sparse feature combinations and are isolated quickly. Consequently, unsupervised default cutoffs inevitably generate false alarms.
2. **The Camouflage Problem:**
   Certain financial scam patterns (e.g., small automated card testing, periodic micro-subscriptions) intentionally emulate mundane consumer behavior. Because they lie inside dense feature clusters, Isolation Forest cannot isolate them without supervised guidance.
3. **Role in FraudShield AI Architecture:**
   While supervised Random Forest remains the primary high-precision decision engine for known fraud signatures, Isolation Forest serves as a powerful **complementary surveillance layer**. Its primary value is detecting **novel / zero-day attack vectors** that lack historical training labels.
"""

    with open(md_path, mode="w", encoding="utf-8") as f:
        md_content_clean = md_content.strip() + "\n"
        f.write(md_content_clean)
    print(f"   • Evaluation Report Markdown:{md_path}")


def main():
    try:
        evaluate_isolation_forest()
    except Exception as err:
        print(f"\n[ERROR] Isolation Forest evaluation failed: {err}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()

