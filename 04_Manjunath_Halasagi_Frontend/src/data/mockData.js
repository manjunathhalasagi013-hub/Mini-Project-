/**
 * FraudShield AI – Mock Telemetry & Kaggle Benchmark Data
 * Grounded in verified experimental audit reports (Step 7 & Step 8 audits)
 */

export const AUDITED_METRICS = {
  random_forest: {
    name: "Random Forest Classifier",
    version: "v1.0.0 (Ensemble Champion)",
    paradigm: "Supervised Ensemble (100 Trees, max_depth=10)",
    status: "PRIMARY CLASSIFIER",
    active: true,
    accuracy: 99.9350,
    precision: 79.61,
    recall: 83.67,
    f1: 0.8159,
    roc_auc: 0.9778,
    pr_auc: 0.8396,
    training_time: "103.70s",
    model_size: "617 KB",
    confusion_matrix: {
      tn: 56843,
      fp: 21,
      fn: 16,
      tp: 82
    },
    strengths: "Decisive 98.5% reduction in false alarms (only 21 vs 1,391 in LR), highest F1-score (0.8159), scale-invariant.",
    limitations: "Tree voting fractions are uncalibrated and require empirical scaling before commercial banking deployment."
  },
  logistic_regression: {
    name: "Logistic Regression Baseline",
    version: "v1.0.0 (Balanced Linear)",
    paradigm: "Supervised Linear (L-BFGS, class_weight='balanced')",
    status: "SUPERVISED BASELINE",
    active: false,
    accuracy: 97.5440,
    precision: 6.08,
    recall: 91.84,
    f1: 0.1140,
    roc_auc: 0.9721,
    pr_auc: 0.7290,
    training_time: "1.62s",
    model_size: "971 bytes",
    confusion_matrix: {
      tn: 55473,
      fp: 1391,
      fn: 8,
      tp: 90
    },
    strengths: "Highest sensitivity (91.84% recall), microsecond inference, transparent linear coefficients.",
    limitations: "Severe false alarm fatigue (1,391 false positives; only 1 in 16 alerts is genuine fraud)."
  },
  isolation_forest: {
    name: "Isolation Forest Anomaly Detector",
    version: "v1.0.0 (iForest Outlier)",
    paradigm: "Unsupervised Path-Length Isolation (contamination='auto')",
    status: "EXPERIMENTAL SURVEILLANCE",
    active: false,
    accuracy: 96.6644,
    precision: 4.22,
    recall: 84.69,
    f1: 0.0803,
    roc_auc: 0.9543,
    pr_auc: 0.2180,
    training_time: "1.95s",
    model_size: "225 KB",
    confusion_matrix: {
      tn: 54979,
      fp: 1885,
      fn: 15,
      tp: 83
    },
    strengths: "Operates with zero historical fraud labels; detects geometric outliers rapidly.",
    limitations: "High false alarm rate (1,885 false positives); cannot distinguish benign high-value spending from malicious scams."
  }
};

export const KPI_SUMMARY = {
  total_volume: 284807,
  legitimate_approved: 284315,
  legitimate_pct: 99.828,
  fraud_interceptions: 492,
  fraud_pct: 0.172,
  test_holdout_size: 56962,
  test_holdout_fraud: 98,
  rf_false_positives: 21,
  fp_reduction_vs_baseline: 98.5,
  avg_inference_latency: "4.8 ms",
  latency_target: "< 10 ms"
};

// Preset transaction sample vectors extracted from the holdout dataset
export const PRESET_SAMPLES = {
  legitimate: {
    name: "Sample 1: Verified Legitimate Micro-Purchase",
    description: "POS Physical Terminal • Local Coffee/Bakery • Standard User Velocity",
    Amount: 38.50,
    Time: 86400,
    Channel: "POS_TERMINAL",
    CardholderRating: "TIER1_VERIFIED",
    features: {
      V1: 1.191857, V2: 0.266151, V3: 0.166480, V4: 0.448154, V5: 0.060018,
      V6: -0.082361, V7: -0.078803, V8: 0.085102, V9: -0.255425, V10: -0.166974,
      V11: 1.612727, V12: 1.065235, V13: 0.489028, V14: -0.218500, V15: 0.635558,
      V16: 0.463917, V17: -0.114805, V18: -0.183361, V19: -0.145783, V20: -0.069083,
      V21: -0.225775, V22: -0.638672, V23: 0.101288, V24: -0.339846, V25: 0.167170,
      V26: 0.125895, V27: -0.008983, V28: 0.014724
    },
    expectedVerdict: "Legitimate",
    fraudScore: 0.0182,
    anomalyScore: -0.1120
  },
  fraud: {
    name: "Sample 2: Critical Card-Not-Present (CNP) Fraud",
    description: "E-Commerce Gateway • High-Velocity Offshore IP • Severe V14/V17 Vector Outlier",
    Amount: 2450.00,
    Time: 40660,
    Channel: "ECOMMERCE",
    CardholderRating: "TIER3_NEW",
    features: {
      V1: -3.043541, V2: -3.157307, V3: 1.088463, V4: 2.288644, V5: 1.359805,
      V6: -1.064823, V7: 0.325574, V8: -0.067794, V9: -0.270953, V10: -1.636735,
      V11: 1.831885, V12: -2.842501, V13: 0.472149, V14: -5.487123, V15: -0.564811,
      V16: -1.821487, V17: -4.382091, V18: -0.982145, V19: 0.541298, V20: 2.102339,
      V21: 0.661696, V22: 0.435477, V23: 1.375966, V24: -0.293803, V25: 0.279798,
      V26: -0.145362, V27: -0.252773, V28: 0.035764
    },
    expectedVerdict: "Fraudulent",
    fraudScore: 0.9412,
    anomalyScore: 0.2318
  },
  anomaly: {
    name: "Sample 3: Velocity Variance Boundary Case",
    description: "SWIFT Wire Transfer • Unverified Device Token • Extreme Amount Deviation",
    Amount: 780.00,
    Time: 92450,
    Channel: "WIRE_TRANSFER",
    CardholderRating: "TIER4_FLAGGED",
    features: {
      V1: -1.543201, V2: 2.341890, V3: -1.890451, V4: 1.120349, V5: -0.892341,
      V6: 0.451230, V7: -1.231450, V8: 1.234102, V9: -0.984123, V10: -0.912340,
      V11: 0.891234, V12: -1.234501, V13: -0.234120, V14: -2.891200, V15: 0.123450,
      V16: -0.984512, V17: -1.894512, V18: -0.451203, V19: 0.123450, V20: 0.451230,
      V21: 0.231450, V22: -0.341203, V23: -0.123450, V24: 0.123450, V25: 0.231450,
      V26: 0.123450, V27: 0.123450, V28: -0.012340
    },
    expectedVerdict: "Fraudulent",
    fraudScore: 0.6840,
    anomalyScore: 0.1420
  }
};

export const MOCK_TRANSACTIONS_LOG = [
  { id: "TX-98421", time: "2026-11-07 15:42:10", amount: 38.50, channel: "POS Terminal", prediction: "Legitimate", score: 0.018, status: "Cleared" },
  { id: "TX-98420", time: "2026-11-07 15:39:44", amount: 2450.00, channel: "E-Commerce", prediction: "Fraudulent", score: 0.941, status: "Flagged" },
  { id: "TX-98419", time: "2026-11-07 15:35:12", amount: 12.99, channel: "POS Terminal", prediction: "Legitimate", score: 0.004, status: "Cleared" },
  { id: "TX-98418", time: "2026-11-07 15:31:02", amount: 780.00, channel: "Wire Transfer", prediction: "Fraudulent", score: 0.684, status: "Flagged" },
  { id: "TX-98417", time: "2026-11-07 15:28:50", amount: 154.20, channel: "POS Terminal", prediction: "Legitimate", score: 0.032, status: "Cleared" },
  { id: "TX-98416", time: "2026-11-07 15:24:19", amount: 89.00, channel: "E-Commerce", prediction: "Legitimate", score: 0.021, status: "Cleared" },
  { id: "TX-98415", time: "2026-11-07 15:19:05", amount: 3120.00, channel: "Crypto Bridge", prediction: "Fraudulent", score: 0.982, status: "Flagged" },
  { id: "TX-98414", time: "2026-11-07 15:12:40", amount: 45.00, channel: "POS Terminal", prediction: "Legitimate", score: 0.009, status: "Cleared" },
  { id: "TX-98413", time: "2026-11-07 15:08:15", amount: 620.00, channel: "Wire Transfer", prediction: "Legitimate", score: 0.114, status: "Cleared" },
  { id: "TX-98412", time: "2026-11-07 15:01:22", amount: 1890.50, channel: "E-Commerce", prediction: "Fraudulent", score: 0.892, status: "Flagged" }
];

export const TEAM_MEMBERS = [
  {
    name: "Machine Learning Operations",
    role: "ML Architecture & Pipeline",
    initials: "ML",
    avatarColor: "bg-primary",
    responsibilities: "Dataset ingestion, stratified 80:20 data preprocessing, StandardScaler feature normalization, Scikit-learn model training (Logistic Regression, Random Forest, Isolation Forest), mathematical evaluation auditing, and cross-team coordination.",
    github: "https://github.com",
    badge: "ML Lead"
  },
  {
    name: "Backend Engineering",
    role: "API & Inference Engine",
    initials: "BE",
    avatarColor: "bg-tertiary",
    responsibilities: "Python Flask REST API development, model inference service endpoints (`/api/predict`), input validation schemas, Supabase PostgreSQL database schemas, and API security authentication.",
    github: "https://github.com",
    badge: "Backend Lead"
  },
  {
    name: "Quality Assurance & SecOps",
    role: "Security & Testing",
    initials: "QA",
    avatarColor: "bg-secondary",
    responsibilities: "Comprehensive system integration testing, automated unit tests, manual edge-case testing, API latency validation, user guides, team workflow handbooks, and capstone presentation documentation.",
    github: "https://github.com",
    badge: "QA & Docs Lead"
  },
  {
    name: "Frontend Systems",
    role: "Interface & Visualization",
    initials: "FE",
    avatarColor: "bg-primary-container",
    responsibilities: "React & Tailwind CSS web dashboard implementation based on Google Stitch exported design system, operational cockpit components, dynamic telemetry visualizers, transaction analysis matrix forms, and responsive mobile adaptation.",
    github: "https://github.com",
    badge: "Frontend Lead"
  }
];

