# FraudShield AI – Frontend Architecture & Folder Structure

**Author:** Manjunath Halasagi (Frontend Developer)  
**Directory:** `04_Manjunath_Halasagi_Frontend/`  

---

## 1. Directory Tree

```text
04_Manjunath_Halasagi_Frontend/
│
├── dist/                                 # Production build output
│   ├── assets/
│   │   ├── index-CImmfwmw.css            # Compiled Tailwind CSS (27.8 KB)
│   │   └── index-Bd06GoQy.js             # Minified React Application Bundle (280.3 KB)
│   └── index.html                        # Production entrypoint
│
├── node_modules/                         # Installed npm packages (React, Vite, Tailwind)
│
├── public/                               # Static web assets
│   └── shield-icon.svg                   # Brand Favicon SVG
│
├── src/                                  # Application Source Code
│   │
│   ├── components/                       # Shared / Reusable UI Components
│   │   ├── Header.jsx                    # Top command bar with breadcrumbs & profile
│   │   ├── Navbar.jsx                    # Landing page top navigation header
│   │   └── Sidebar.jsx                   # Persistent application navigation sidebar
│   │
│   ├── data/                             # Mock & Audited Datasets
│   │   └── mockData.js                   # Holdout statistics, audited metrics, presets
│   │
│   ├── pages/                            # Full-Page Views
│   │   ├── FraudDetectionResult.jsx      # Result view with circular risk dial & specs
│   │   ├── LandingPage.jsx               # Hero, capabilities, flow, capstone credits
│   │   ├── MainDashboard.jsx             # Operations cockpit, KPI cards, waveform
│   │   ├── ModelPerformance.jsx          # Benchmark cards & interactive 2x2 confusion matrix
│   │   ├── PrecisionSystem.jsx           # Cost-matrix simulator & threshold tuning
│   │   ├── SettingsAbout.jsx             # Tabbed settings, team roster, tech stack
│   │   ├── TransactionAnalysis.jsx       # 30-feature matrix form with presets & JSON preview
│   │   └── TransactionHistory.jsx        # Searchable transaction log table with CSV export
│   │
│   ├── services/                         # Networking & API Layer
│   │   └── api.js                        # Flask REST client with offline fallback simulator
│   │
│   ├── App.jsx                           # Primary layout coordinator & page state manager
│   ├── index.css                         # Tailwind directives & typography layers
│   └── main.jsx                          # React DOM initialization
│
├── .gitkeep                              # Directory preservation
├── BACKEND_INTEGRATION_GUIDE.md          # Backend API contract for Sumedha Kulkarni
├── FRONTEND_IMPLEMENTATION_REPORT.md     # Detailed phase-by-phase implementation log
├── FRONTEND_README.md                    # Quickstart & operational handbook
├── FRONTEND_STRUCTURE.md                 # Architecture & folder structure (this file)
├── index.html                            # Development HTML template (Fonts & Material Icons)
├── package.json                          # Dependencies & build scripts
├── postcss.config.js                     # PostCSS plugins (Tailwind, Autoprefixer)
├── tailwind.config.js                    # Stitch custom fintech color palette & fonts
└── vite.config.js                        # Vite dev server and React plugin configuration
```

---

## 2. Component Hierarchy & Flow

```
                              [ App.jsx ]
                                   │
              ┌────────────────────┴────────────────────┐
              ▼                                         ▼
      [ LandingPage.jsx ]                      [ Dashboard Shell ]
              │                                         │
        [ Navbar.jsx ]                   ┌──────────────┴──────────────┐
                                         ▼                             ▼
                                  [ Sidebar.jsx ]                [ Header.jsx ]
                                                                       │
                                              ┌────────────────────────┴────────────────────────┐
                                              ▼                                                 ▼
                                     [ MainDashboard.jsx ]                            [ TransactionAnalysis.jsx ]
                                              │                                                 │
                                              ▼                                                 ▼
                                  [ TransactionHistory.jsx ]                         [ FraudDetectionResult.jsx ]
                                              │                                                 │
                                              ▼                                                 ▼
                                   [ ModelPerformance.jsx ]                            [ PrecisionSystem.jsx ]
                                              │
                                              ▼
                                    [ SettingsAbout.jsx ]
```

---

## 3. Design Tokens & Styling Architecture

The styling strictly mirrors `stitch_fraudshield_ai_platform/fraud_detection_precision_system/DESIGN.md`:

### Color Palette
- **Canvas / Root Background:** `#0b1326` (`bg-background`)
- **Containers Lowest:** `#060e20` (`bg-surface-container-lowest`)
- **Containers Low:** `#131b2e` (`bg-surface-container-low`)
- **Containers Default:** `#171f33` (`bg-surface-container`)
- **Containers High:** `#222a3d` (`bg-surface-container-high`)
- **Primary Accent (Cyan):** `#38bdf8` (`bg-primary-container`, text `#8ed5ff`)
- **Safe / Legitimate (Emerald):** `#56e5a9` (`text-tertiary`, `bg-tertiary-container`)
- **Threat / Fraud (Crimson):** `#ef4444` (`text-error`, `bg-error-container`)
- **Secondary (Indigo):** `#c0c1ff` (`text-secondary`, `bg-secondary-container`)

### Typography
- **UI Structure:** `Geist` (Google Fonts, weights 400, 500, 600, 700, 800)
- **Telemetry & Numbers:** `JetBrains Mono` (Google Fonts, weights 400, 500, 600, 700)
- **Icons:** `Material Symbols Outlined` (Google Fonts)

