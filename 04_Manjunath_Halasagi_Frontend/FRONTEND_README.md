# FraudShield AI – Frontend Web Application

**Project Name:** FraudShield AI – Smart Financial Scam & Transaction Detection System  
**Developer:** Manjunath Halasagi (Frontend Developer)  
**Coordination:** Satvik Kulkarni (Machine Learning Developer and Project Coordinator)  
**Backend Partner:** Sumedha Kulkarni (Backend Developer)  
**QA & Documentation:** Shweta Metagudda (Testing and Documentation)  
**Design Reference:** Google Stitch Exported Designs (`stitch_fraudshield_ai_platform`)  

---

## 1. Overview

The FraudShield AI frontend is an enterprise-inspired, dark-themed financial cyber-risk intelligence cockpit built with **React 18**, **Vite**, and **Tailwind CSS**. It directly implements the visual and architectural specifications exported from **Google Stitch**, tailored specifically to interact with our Scikit-learn machine learning models trained on 284,807 Kaggle credit card transactions.

---

## 2. Technology Stack

- **Framework:** React 18 (Functional Components, Hooks)
- **Build Tool:** Vite 6 (Ultra-fast HMR, ES modules)
- **Styling:** Tailwind CSS 3.4 (Custom tonal fintech palette)
- **Typography:** Google Fonts (`Geist` for UI & display, `JetBrains Mono` for telemetry & vectors)
- **Icons:** Google Material Symbols Outlined
- **API Client:** Standalone fetch client with graceful offline Kaggle holdout simulation

---

## 3. Quickstart & Commands

All development and execution commands must be run from inside this directory:

```bash
cd 04_Manjunath_Halasagi_Frontend
```

### Install Dependencies
```bash
npm install
```

### Start Local Development Server
```bash
npm run dev
```
The application will launch immediately at `http://localhost:3000` (or `http://localhost:5173`).

### Production Build
```bash
npm run build
```
Generates an optimized, tree-shaken static bundle in `04_Manjunath_Halasagi_Frontend/dist/`.

### Preview Production Build
```bash
npm run preview
```

---

## 4. Implemented Website Pages

1. **Landing Page (`/`):** Full-bleed hero section with ambient glows, live surveillance card, radar dial, key metrics (284,807 transactions, 79.61% precision, 98.5% FP reduction), capabilities grid, how it works flow, 3-model benchmark table, and capstone team credits.
2. **Main Dashboard:** Persistent dark sidebar, executive command header, 4 primary KPI cards, interactive transaction velocity waveform, PCA divergence radar indicators, and real-time recent transaction stream table.
3. **Transaction Analysis:** Interactive 30-feature ingestion matrix:
   - One-click presets: Legitimate Micro-Purchase ($38.50), Critical CNP Fraud ($2,450.00), and Velocity Variance Boundary ($780.00).
   - Dynamic model target switcher (Random Forest primary, Logistic Regression baseline, Isolation Forest surveillance).
   - Inputs for Amount, Time, Channel, Risk Profile, and all 28 PCA vectors (V1–V28).
   - Live formatted JSON payload preview with float32 shape indicators.
4. **Fraud Detection Result:** Forensic verdict banner, circular animated SVG threat dial, multi-model consensus telemetry, transaction spec breakdown, feature attribution bars (V14, V17, V12), advisory prototype recommendation, and JSON incident export.
5. **Model Performance:** Side-by-side scorecards for Random Forest, Logistic Regression, and Isolation Forest with audited metrics (Accuracy, Precision, Recall, F1, ROC-AUC), interactive 2x2 confusion matrix visualizer, and holdout telemetry strips.
6. **Precision System:** Interactive decision threshold slider ($\tau = 0.10$ to $0.90$), dynamic recall vs. precision tradeoff gauges, asymmetric banking cost-matrix loss simulator ($2,450 missed fraud penalty vs $15 false alarm cost), and active rule streams.
7. **Transaction History:** High-density searchable transaction audit log, prediction status filters (All, Legitimate, Fraudulent), CSV data export, and click-to-inspect forensic details.
8. **Settings & About:** 5-tab documentation hub covering Capstone Overview, Technology Stack, Team Member assignments, Analyst Profile/API Endpoints, and Supabase Database schemas.

---

## 5. Offline Simulation & Live Flask Integration

- **When Flask backend is running (`http://localhost:5000`):** The frontend sends live JSON requests to `/api/predict` and displays real-time model inferences.
- **When Flask backend is offline:** The frontend automatically activates its built-in Kaggle holdout heuristic simulator, calculating deterministic risk scores from PCA vector divergence and clearly labeling the output as `Demonstration Simulator (Backend Offline)`.

