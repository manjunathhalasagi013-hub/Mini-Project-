"""
FraudShield AI – Flask Backend REST API
Author: Sumedha Kulkarni (Backend Developer), Satvik Kulkarni (ML Developer & Coordinator)
Module: 02_Sumedha_Kulkarni_Backend/app.py

Purpose:
    Core communication hub for FraudShield AI.
    Exposes RESTful API endpoints for the React frontend, ingests transaction JSON payloads,
    sanitizes input, routes 30 numerical features to the ML inference service,
    and returns standardized classification and anomaly detection results.

Endpoints:
    GET  /api/health   - Service health status and ML model readiness.
    POST /api/predict  - Evaluates a single transaction using the pre-trained ML models.

Academic Prototype Notice:
    FraudShield AI is an academic demonstration prototype. It does not perform real-world
    banking clearance, automated transaction blocking, or cardholder notifications.
"""

import os
import sys
import time
import logging
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple
import requests
from flask import Flask, jsonify, request, g
from flask_cors import CORS

try:
    from dotenv import load_dotenv
    _backend_dir = Path(__file__).resolve().parent
    load_dotenv(_backend_dir / ".env", override=False)
    load_dotenv(_backend_dir.parent / "04_Manjunath_Halasagi_Frontend" / ".env", override=False)
except Exception:
    pass


# ==============================================================================
# 1. SETUP LOGGING & ML ARCHITECTURE PATH RESOLUTION
# ==============================================================================

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("fraudshield_backend")

# Resolve project paths dynamically (zero hardcoded machine paths)
BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BACKEND_DIR.parent
ML_ARCH_DIR = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "07_ML_Architecture"

# Register ML Architecture and Backend directory in sys.path
    if str(p) not in sys.path:
        sys.path.insert(0, str(p))

# Import existing ML service artifacts and custom exceptions
try:
    from fraud_detector_service import (
        get_fraud_detector_service,
        predict_transaction,
        FEATURE_NAMES,
        EXPECTED_FEATURE_COUNT,
        ValidationError,
        MissingFeatureError,
        ExtraFeatureError,
        InvalidDataFormatError,
        InvalidValueError,
        ModelNotLoadedError,
        RECOMMENDATION_LEGITIMATE,
        RECOMMENDATION_FRAUDULENT,
    )
    ML_IMPORT_SUCCESS = True
    ML_IMPORT_ERROR = None
except Exception as e:
    ML_IMPORT_SUCCESS = False
    ML_IMPORT_ERROR = str(e)
    logger.error(f"Critical: Failed to import ML inference service: {e}", exc_info=True)

# Import Fraud Protection & Response Engine
try:
    from protection_engine import (
        get_protection_service,
        get_incident_service,
        TransactionStatus,
        InvalidStatusTransitionError,
        RiskLevel,
        ProtectionAction,
        UserAction,
        require_auth,
    )
    from protection_engine.auth import verify_supabase_token, get_supabase_config
    PROTECTION_ENGINE_AVAILABLE = True
except Exception as pe_err:
    PROTECTION_ENGINE_AVAILABLE = False
    logger.error(f"Failed to load protection engine: {pe_err}", exc_info=True)


# ==============================================================================
# 2. APPLICATION FACTORY
# ==============================================================================

def create_app(testing: bool = False) -> Flask:
    """
    Creates and configures the Flask application instance.
    
    Args:
        testing: Enable Flask testing mode if True.
        
    Returns:
        Flask: Configured application instance.
    """
    app = Flask(__name__)
    app.config["TESTING"] = testing

    # Configure CORS (Configurable via environment variable)
    raw_cors = os.environ.get(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173,http://localhost:3000,http://127.0.0.1:3000,http://fraudshield.local:3000,http://localhost:5000"
    )
    allowed_origins = [origin.strip() for origin in raw_cors.split(",") if origin.strip()]
    CORS(app, resources={r"/api/*": {"origins": allowed_origins}}, supports_credentials=True)

    # Pre-load ML Service Singleton at startup
    app.ml_loaded = False
    if ML_IMPORT_SUCCESS:
        try:
            service = get_fraud_detector_service()
            if getattr(service, "_is_loaded", False):
                app.ml_loaded = True
                logger.info("FraudShield ML inference service successfully initialized in memory.")
        except Exception as e:
            logger.error(f"Failed to initialize ML models at startup: {e}", exc_info=True)
            app.ml_loaded = False
    else:
        logger.warning(f"ML service could not be imported: {ML_IMPORT_ERROR}")

    # --------------------------------------------------------------------------
    # API ENDPOINTS
    # --------------------------------------------------------------------------

    @app.route("/api/health", methods=["GET"])
    def health_check():
        """
        Health and readiness check endpoint.
        Verifies that Flask is operational and confirms ML model availability.
        """
        status_str = "healthy" if app.ml_loaded else "degraded"
        return jsonify({
            "status": status_str,
            "service": "FraudShield AI Backend API",
            "version": "1.0.0 (Academic Prototype)",
            "ml_service_loaded": app.ml_loaded,
            "protection_engine_loaded": PROTECTION_ENGINE_AVAILABLE,
            "primary_classifier": "Random Forest Classifier",
            "baseline_model": "Logistic Regression",
            "anomaly_detector": "Isolation Forest",
            "expected_feature_count": EXPECTED_FEATURE_COUNT if ML_IMPORT_SUCCESS else 30,
            "cors_allowed_origins": allowed_origins
        }), (200 if app.ml_loaded else 503)

    @app.route("/api/predict", methods=["POST"])
    def predict():
        """
        Transaction fraud prediction endpoint.
        
        Supports both:
          1. Frontend payload: {"transaction": {...}, "model": "rf"}
          2. Direct 30-feature payload: {"Time": ..., "V1": ..., ..., "Amount": ...}
          
        Extracts strictly the 30 ML features, filters UI-only metadata,
        invokes the ML inference engine, and returns a standardized response.
        """
        # 1. Verify ML Service readiness
        if not app.ml_loaded:
            logger.error("Predict endpoint invoked, but ML models are not loaded.")
            return jsonify({
                "status": "error",
                "error_type": "ModelNotLoadedError",
                "message": "Machine learning prediction service is currently unavailable. Ensure models are trained."
            }), 503

        # 2. Ingest and validate JSON body
        payload = request.get_json(silent=True)
        if payload is None or not isinstance(payload, dict):
            return jsonify({
                "status": "error",
                "error_type": "InvalidJSONError",
                "message": "Request body must be a valid JSON object."
            }), 400

        # 3. Extract transaction dictionary and metadata
        # Supports frontend nested structure {"transaction": {...}, "model": "..."}
        if "transaction" in payload and isinstance(payload["transaction"], dict):
            raw_tx = payload["transaction"]
            model_selector = payload.get("model", "rf")
        else:
            raw_tx = payload
            model_selector = payload.get("model", "rf")

        # Capture frontend transaction ID if supplied (for response tracking)
        transaction_id = raw_tx.get("transaction_id") or payload.get("transaction_id")

        # 4. Check for missing ML features before extraction
        missing_features = [f for f in FEATURE_NAMES if f not in raw_tx]
        if missing_features:
            return jsonify({
                "status": "error",
                "error_type": "MissingFeatureError",
                "message": f"Transaction payload is missing {len(missing_features)} required feature(s): {missing_features}"
            }), 400

        # 5. Extract strictly the 30 canonical ML features
        # This safely filters out frontend-only metadata (e.g. Channel, CardholderProfile, transaction_id)
        sanitized_input: Dict[str, Any] = {f: raw_tx[f] for f in FEATURE_NAMES}

        # 6. Verify Optional Supabase Bearer Token (if provided)
        auth_header = request.headers.get("Authorization")
        authenticated_user_id = None
        if auth_header and auth_header.startswith("Bearer ") and PROTECTION_ENGINE_AVAILABLE:
            token = auth_header.split(" ", 1)[1].strip()
            supabase_url, supabase_key = get_supabase_config()
            if supabase_url and supabase_key and token:
                is_valid, user_data, _ = verify_supabase_token(token)
                if is_valid and user_data:
                    authenticated_user_id = user_data.get("id")
                else:
                    logger.warning("Bearer token provided on /api/predict failed Supabase verification.")
                    return jsonify({
                        "status": "error",
                        "error_type": "UnauthorizedError",
                        "message": "Invalid or expired Supabase authentication session."
                    }), 401

        # 7. Execute inference via the decoupled ML service with precise timing
        try:
            inference_start = time.perf_counter()
            result = predict_transaction(sanitized_input)
            inference_latency_ms = round((time.perf_counter() - inference_start) * 1000, 2)

            # Attach measured inference timing and evaluated features
            result["inference_latency_ms"] = inference_latency_ms
            result["evaluated_features"] = {
                "Amount": float(sanitized_input["Amount"]),
                "Time": float(sanitized_input["Time"]),
                "V14": float(sanitized_input["V14"]),
                "V12": float(sanitized_input["V12"]),
                "V17": float(sanitized_input["V17"]),
                "V10": float(sanitized_input["V10"]),
            }

            if authenticated_user_id:
                result["authenticated_user_id"] = authenticated_user_id

            # Attach preserved transaction_id for frontend UI correlation
            if transaction_id is not None:
                result["transaction_id"] = str(transaction_id)

            # Document model selector:
            result["requested_model"] = model_selector

            return jsonify(result), 200

        except (ValidationError, MissingFeatureError, ExtraFeatureError,
                InvalidDataFormatError, InvalidValueError) as val_err:
            logger.warning(f"Input validation rejected transaction: {val_err}")
            return jsonify({
                "status": "error",
                "error_type": type(val_err).__name__,
                "message": str(val_err)
            }), 400

        except Exception as exc:
            # Log full stack trace internally for server diagnostics
            logger.error(f"Unexpected internal inference failure: {exc}", exc_info=True)
            # Return sanitized public error (never expose paths, stack traces, or credentials)
            return jsonify({
                "status": "error",
                "error_type": "InternalInferenceError",
                "message": "An internal server error occurred while processing transaction prediction."
            }), 500

    # --------------------------------------------------------------------------
    # FRAUD PROTECTION & RESPONSE ENGINE ENDPOINTS (STEP 16 & STEP 16.2 REMEDIATION)
    # --------------------------------------------------------------------------

    @app.route("/api/protection/evaluate", methods=["POST"])
    @require_auth
    def protection_evaluate():
        """
        Evaluates transaction risk server-authoritatively and returns an actionable protective decision.
        
        Security Controls (Step 16.2 Remediation):
          - Mandatory Supabase Bearer Authentication: Enforced via @require_auth.
          - Server-Authoritative Inference: Backend extracts strictly the 30 raw features and
            runs predict_transaction() internally. Client-supplied prediction scores, labels,
            or recommended actions are strictly discarded/ignored to prevent spoofing.
          - Transaction Registration: Registers the transaction in ProtectionService under the
            authenticated user's verified UUID.
        """
        if not PROTECTION_ENGINE_AVAILABLE:
            return jsonify({
                "status": "error",
                "error_type": "ServiceUnavailable",
                "message": "Protection engine service is not available."
            }), 503

        if not app.ml_loaded:
            return jsonify({
                "status": "error",
                "error_type": "ModelNotLoadedError",
                "message": "ML inference service is not loaded."
            }), 503

        payload = request.get_json(silent=True)
        if payload is None or not isinstance(payload, dict):
            return jsonify({
                "status": "error",
                "error_type": "InvalidJSONError",
                "message": "Request body must be a valid JSON object."
            }), 400

        # Extract transaction container (supports both {"transaction": {...}} and flat payload)
        raw_tx = payload.get("transaction") if ("transaction" in payload and isinstance(payload["transaction"], dict)) else payload
        tx_id = payload.get("transaction_id") or raw_tx.get("transaction_id")

        # Validate that all 30 required ML features are present
        missing_features = [f for f in FEATURE_NAMES if f not in raw_tx]
        if missing_features:
            return jsonify({
                "status": "error",
                "error_type": "MissingFeatureError",
                "message": f"Transaction payload is missing {len(missing_features)} required feature(s): {missing_features}"
            }), 400

        # Build sanitized feature vector with explicit float conversion
        # Strictly ignores any client-supplied fraud_score, is_fraud, prediction, risk_level, etc.
        try:
            sanitized_input: Dict[str, Any] = {f: float(raw_tx[f]) for f in FEATURE_NAMES}
        except (ValueError, TypeError) as conv_err:
            return jsonify({
                "status": "error",
                "error_type": "InvalidValueError",
                "message": f"Feature values must be valid numeric floating-point numbers: {conv_err}"
            }), 400

        # Execute genuine server-side ML inference
        try:
            inference_start = time.perf_counter()
            ml_result = predict_transaction(sanitized_input)
            inference_latency_ms = round((time.perf_counter() - inference_start) * 1000, 2)
            ml_result["inference_latency_ms"] = inference_latency_ms
        except (ValidationError, MissingFeatureError, ExtraFeatureError,
                InvalidDataFormatError, InvalidValueError) as val_err:
            return jsonify({
                "status": "error",
                "error_type": type(val_err).__name__,
                "message": str(val_err)
            }), 400
        except Exception as exc:
            logger.error(f"Inference failure in protection evaluate: {exc}", exc_info=True)
            return jsonify({
                "status": "error",
                "error_type": "InternalInferenceError",
                "message": "An internal error occurred during ML model inference."
            }), 500

        # Evaluate risk policy and register transaction under authenticated user's UUID
        try:
            protection_service = get_protection_service()
            decision = protection_service.evaluate_transaction(
                ml_result=ml_result,
                transaction_id=tx_id,
                user_id=g.current_user_id,
                raw_features=sanitized_input
            )

            # Response structure conforming to Step 16.2 Section 8 specifications
            # with top-level compatibility attributes for existing frontend views
            response_payload = {
                "success": True,
                "transaction_id": decision["transaction_id"],
                "detection": decision["detection"],
                "protection": decision["protection"],
                "user_actions": decision["user_actions"],
                "simulation": True,
                "timestamp": decision["timestamp"],
                # Top-level convenience aliases
                "fraud_score": decision["detection"]["fraud_score"],
                "prediction": decision["detection"]["prediction"],
                "is_fraud": decision["detection"]["is_fraud"],
                "anomaly_score": decision["detection"]["anomaly_score"],
                "evaluated_features": {
                    "Amount": float(sanitized_input["Amount"]),
                    "Time": float(sanitized_input["Time"]),
                    "V14": float(sanitized_input["V14"]),
                    "V12": float(sanitized_input["V12"]),
                    "V17": float(sanitized_input["V17"]),
                    "V10": float(sanitized_input["V10"]),
                },
                "logistic_regression_result": ml_result.get("logistic_regression_result"),
                "isolation_forest_result": ml_result.get("isolation_forest_result"),
                "inference_latency_ms": inference_latency_ms,
                "model_name": decision["detection"]["model"],
                "model_version": decision["detection"]["model_version"],
            }
            return jsonify(response_payload), 200

        except Exception as exc:
            logger.error(f"Protection evaluation failure: {exc}", exc_info=True)
            return jsonify({
                "status": "error",
                "error_type": "InternalProtectionError",
                "message": "An internal error occurred while evaluating transaction protection."
            }), 500

    @app.route("/api/protection/confirm", methods=["POST"])
    @require_auth
    def protection_confirm():
        """
        Records cardholder confirmation that they authorized the transaction.
        Enforces verified user ownership and lifecycle FSM rules.
        """
        if not PROTECTION_ENGINE_AVAILABLE:
            return jsonify({
                "status": "error",
                "error_type": "ServiceUnavailable",
                "message": "Protection engine service is not available."
            }), 503

        payload = request.get_json(silent=True)
        if payload is None or not isinstance(payload, dict):
            return jsonify({
                "status": "error",
                "error_type": "InvalidJSONError",
                "message": "Request body must be a valid JSON object."
            }), 400

        tx_id = payload.get("transaction_id")
        if not tx_id or not isinstance(tx_id, str) or not tx_id.strip():
            return jsonify({
                "status": "error",
                "error_type": "MissingParameterError",
                "message": "Field 'transaction_id' is required."
            }), 400

        notes = payload.get("notes")

        try:
            protection_service = get_protection_service()
            result = protection_service.confirm_transaction(
                transaction_id=tx_id.strip(),
                user_id=g.current_user_id,
                notes=notes
            )
            return jsonify(result), 200
        except KeyError:
            # Consistent 404 response: prevents leaking existence of another user's transaction
            return jsonify({
                "status": "error",
                "error_type": "TransactionNotFoundError",
                "message": f"Transaction '{tx_id.strip()}' was not found in active session registry."
            }), 404
        except InvalidStatusTransitionError as ste:
            return jsonify({
                "status": "error",
                "error_type": "InvalidStatusTransitionError",
                "message": str(ste)
            }), 400
        except Exception as exc:
            logger.error(f"Transaction confirmation error: {exc}", exc_info=True)
            return jsonify({
                "status": "error",
                "error_type": "InternalProtectionError",
                "message": "An internal error occurred while confirming transaction."
            }), 500

    @app.route("/api/protection/report", methods=["POST"])
    @require_auth
    def protection_report():
        """
        Records cardholder report that a transaction was unauthorized.
        Transitions status to REPORTED_UNAUTHORIZED, creates a SecurityIncident,
        and enforces verified user ownership.
        """
        if not PROTECTION_ENGINE_AVAILABLE:
            return jsonify({
                "status": "error",
                "error_type": "ServiceUnavailable",
                "message": "Protection engine service is not available."
            }), 503

        payload = request.get_json(silent=True)
        if payload is None or not isinstance(payload, dict):
            return jsonify({
                "status": "error",
                "error_type": "InvalidJSONError",
                "message": "Request body must be a valid JSON object."
            }), 400

        tx_id = payload.get("transaction_id")
        if not tx_id or not isinstance(tx_id, str) or not tx_id.strip():
            return jsonify({
                "status": "error",
                "error_type": "MissingParameterError",
                "message": "Field 'transaction_id' is required."
            }), 400

        reason = payload.get("reason")

        try:
            protection_service = get_protection_service()
            result = protection_service.report_unauthorized(
                transaction_id=tx_id.strip(),
                reason=reason,
                user_id=g.current_user_id
            )
            return jsonify(result), 200
        except KeyError:
            # Consistent 404 response: prevents leaking existence of another user's transaction
            return jsonify({
                "status": "error",
                "error_type": "TransactionNotFoundError",
                "message": f"Transaction '{tx_id.strip()}' was not found in active session registry."
            }), 404
        except InvalidStatusTransitionError as ste:
            return jsonify({
                "status": "error",
                "error_type": "InvalidStatusTransitionError",
                "message": str(ste)
            }), 400
        except Exception as exc:
            logger.error(f"Unauthorized report error: {exc}", exc_info=True)
            return jsonify({
                "status": "error",
                "error_type": "InternalProtectionError",
                "message": "An internal error occurred while reporting unauthorized transaction."
            }), 500

    @app.route("/api/protection/status/<transaction_id>", methods=["GET"])
    @require_auth
    def protection_status(transaction_id):
        """
        Retrieves the current simulated lifecycle status, detection summary,
        and state transition history of a transaction owned by the authenticated user.
        """
        if not PROTECTION_ENGINE_AVAILABLE:
            return jsonify({
                "status": "error",
                "error_type": "ServiceUnavailable",
                "message": "Protection engine service is not available."
            }), 503

        if not transaction_id or not transaction_id.strip():
            return jsonify({
                "status": "error",
                "error_type": "InvalidTransactionIdError",
                "message": "Transaction ID must be provided in path."
            }), 400

        protection_service = get_protection_service()
        record = protection_service.get_transaction_status(
            transaction_id=transaction_id.strip(),
            user_id=g.current_user_id
        )
        if not record:
            # Consistent 404: returned if not found OR if owned by a different user
            return jsonify({
                "status": "error",
                "error_type": "TransactionNotFoundError",
                "message": f"Transaction '{transaction_id.strip()}' was not found in active session registry."
            }), 404

        return jsonify({
            "success": True,
            **record
        }), 200

    @app.route("/api/protection/incidents", methods=["GET"])
    @require_auth
    def protection_incidents():
        """
        Retrieves security incidents strictly owned by the authenticated user.
        Client-supplied user_id query parameters are ignored.
        """
        if not PROTECTION_ENGINE_AVAILABLE:
            return jsonify({
                "status": "error",
                "error_type": "ServiceUnavailable",
                "message": "Protection engine service is not available."
            }), 503

        # Derive user identity strictly from verified token
        authenticated_user_id = g.current_user_id
        tx_id_filter = request.args.get("transaction_id")
        type_filter = request.args.get("incident_type")

        incident_service = get_incident_service()
        incidents = incident_service.list_incidents(
            user_id=authenticated_user_id,
            transaction_id=tx_id_filter,
            incident_type=type_filter
        )

        return jsonify({
            "success": True,
            "count": len(incidents),
            "incidents": incidents,
            "persistence": "In-memory simulation record (Supabase PostgreSQL integration pending)"
        }), 200

    # --------------------------------------------------------------------------
    # GENERIC ERROR HANDLERS (SANITIZED REST RESPONSES)
    # --------------------------------------------------------------------------

    @app.errorhandler(404)
    def handle_not_found(e):
        return jsonify({
            "status": "error",
            "error_type": "NotFound",
            "message": "The requested API resource was not found."
        }), 404

    @app.errorhandler(405)
    def handle_method_not_allowed(e):
        return jsonify({
            "status": "error",
            "error_type": "MethodNotAllowed",
            "message": "The HTTP method is not allowed for this endpoint."
        }), 405

    @app.errorhandler(500)
    def handle_server_error(e):
        logger.error(f"Internal server error: {e}")
        return jsonify({
            "status": "error",
            "error_type": "InternalServerError",
            "message": "An unexpected internal server error occurred."
        }), 500

    return app


# ==============================================================================
# 3. DIRECT EXECUTION ENTRYPOINT
# ==============================================================================

app = create_app()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    host = os.environ.get("HOST", "127.0.0.1")
    debug = os.environ.get("FLASK_DEBUG", "True").lower() in ("true", "1", "t")

    print("\n" + "=" * 70)
    print("      FRAUDSHIELD AI – FLASK BACKEND REST API SERVER")
    print("=" * 70)
    print(f"Host:            http://{host}:{port}")
    print(f"Health Endpoint: http://{host}:{port}/api/health")
    print(f"Predict Route:   http://{host}:{port}/api/predict (POST)")
    print(f"ML Service:      {'LOADED & READY' if app.ml_loaded else 'DEGRADED / NOT LOADED'}")
    print("=" * 70 + "\n")

    app.run(host=host, port=port, debug=debug)

