# FraudShield AI – Backend Authentication & Secure Integration Guide
**Author:** Sumedha Kulkarni (Backend Lead), Satvik Kulkarni (ML Coordinator)  
**Module:** `02_Sumedha_Kulkarni_Backend/app.py`  
**Date:** November 2026

---

## 1. Architecture Overview

FraudShield AI implements a decoupled, defense-in-depth security model connecting the React Frontend, Python Flask REST API, and Supabase Authentication / Database.

```
┌─────────────────────────────────┐
│     React 18 Frontend           │
│  (Vite + Tailwind + Sentry UI)  │
└───────┬─────────────────┬───────┘
        │                 │
 (1) Auth Bearer JWT     (2) Direct RLS PostgREST
        │                 │
        ▼                 ▼
┌──────────────┐   ┌─────────────────────────────┐
│ Flask API    │   │ Supabase PostgreSQL (Cloud) │
│ (:5000)      │   │ - Row Level Security (RLS)  │
│ - ML Service │   │ - profiles, transactions    │
│ - Validation │   │ - detection_results         │
└──────────────┘   └─────────────────────────────┘
```

---

## 2. Token Flow & Bearer Header Verification

1. When an analyst logs in via [`LoginPage.jsx`](file:///d:/A.%20ZProjects/FraudShield%20AI/04_Manjunath_Halasagi_Frontend/src/pages/auth/LoginPage.jsx), Supabase Auth issues a cryptographically signed JWT `access_token`.
2. When the analyst submits a transaction in [`TransactionAnalysis.jsx`](file:///d:/A.%20ZProjects/FraudShield%20AI/04_Manjunath_Halasagi_Frontend/src/pages/TransactionAnalysis.jsx), the frontend attaches the session token:
   ```http
   POST /api/predict HTTP/1.1
   Host: 127.0.0.1:5000
   Content-Type: application/json
   Authorization: Bearer eyJhbGciOiJIUzI1NiIsIn...
   ```
3. Flask extracts the Bearer token in [`app.py`](file:///d:/A.%20ZProjects/FraudShield%20AI/02_Sumedha_Kulkarni_Backend/app.py):
   ```python
   auth_header = request.headers.get("Authorization")
   if auth_header and auth_header.startswith("Bearer "):
       token = auth_header.split(" ", 1)[1].strip()
       # Cryptographically validated against Supabase Auth gateway
       resp = requests.get(f"{SUPABASE_URL}/auth/v1/user", headers={"Authorization": f"Bearer {token}", "apikey": SUPABASE_ANON_KEY})
       if resp.status_code == 200:
           user_id = resp.json().get("id")
       else:
           return jsonify({"error": "Unauthorized"}), 401
   ```
4. If an invalid or expired token is passed, Flask rejects the request with HTTP 401 (`UnauthorizedError`).
5. In local prototype demonstration mode, if no Authorization header is provided, the prediction endpoint remains accessible to support offline standalone testing.

---

## 3. Server-Side Environment Variables

The backend reads configuration from environment variables (or `.env` in `02_Sumedha_Kulkarni_Backend/`):

| Variable | Scope | Description |
| :--- | :--- | :--- |
| `FLASK_PORT` | Server | Port to listen on (default: `5000`) |
| `CORS_ORIGINS` | Server | Allowed origins (default: `http://localhost:3000,http://127.0.0.1:3000`) |
| `SUPABASE_URL` | Server | Supabase project URL (`https://<project>.supabase.co`) |
| `SUPABASE_ANON_KEY` | Server | Supabase public publishable/anon key |

**Security Guarantee:**  
Never commit server secrets to Git. `.env` files are explicitly excluded via `.gitignore`.

---

## 4. Starting the Flask Backend

From the project root:

```powershell
# Using the project virtual environment
& "d:\A. ZProjects\FraudShield AI\.venv\Scripts\python.exe" "02_Sumedha_Kulkarni_Backend/app.py"
```

Expected startup log:
```log
2026-11-08 20:42:09 [INFO] fraudshield_backend: FraudShield ML inference service successfully initialized in memory.
 * Running on http://127.0.0.1:5000
```

