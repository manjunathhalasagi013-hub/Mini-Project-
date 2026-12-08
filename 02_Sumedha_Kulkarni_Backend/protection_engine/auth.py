"""
FraudShield AI – Supabase Authentication Middleware for Flask
Author: Sumedha Kulkarni (Backend Developer)
Module: 02_Sumedha_Kulkarni_Backend/protection_engine/auth.py

Purpose:
    Provides cryptographic verification of Supabase access tokens for Flask endpoints.
    Enforces server-side authentication, extracts verified user identity (UUID),
    and prevents Broken Object-Level Authorization (BOLA/IDOR).

Security Rules:
    1. Read token strictly from the HTTP 'Authorization: Bearer <token>' header.
    2. Verify token against the live Supabase Auth verification endpoint (/auth/v1/user).
    3. Extract user UUID from the cryptographic response; NEVER trust user_id from query/body.
    4. Reject missing, invalid, expired, or revoked tokens with HTTP 401.
    5. Return HTTP 403 when authorization is explicitly denied.
    6. Never log or leak bearer tokens or credentials in logs or error messages.
"""

import functools
import logging
import os
from typing import Any, Callable, Dict, Optional, Tuple
from flask import g, jsonify, request
import requests

logger = logging.getLogger("fraudshield_auth")

MISSING_CONFIG_ERROR = (
    "Authentication service configuration is incomplete. Missing required environment variables: "
    "SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY (or SUPABASE_ANON_KEY). Please configure them in .env."
)


def get_supabase_config() -> Tuple[Optional[str], Optional[str]]:
    """
    Retrieves the Supabase base URL and public key from environment variables.
    Supports standard backend naming and Vite frontend naming fallbacks.
    """
    url = (
        os.environ.get("SUPABASE_URL")
        or os.environ.get("VITE_SUPABASE_URL")
    )
    key = (
        os.environ.get("SUPABASE_PUBLISHABLE_KEY")
        or os.environ.get("SUPABASE_ANON_KEY")
        or os.environ.get("VITE_SUPABASE_PUBLISHABLE_KEY")
    )
    if url:
        url = url.rstrip("/")
    return url, key


def verify_supabase_token(token: str) -> Tuple[bool, Optional[Dict[str, Any]], Optional[str]]:
    """
    Verifies a Supabase Bearer access token against the Supabase GoTrue Auth service.

    Args:
        token: Plain JWT access token string extracted from Authorization header.

    Returns:
        Tuple of (is_valid: bool, user_dict: Optional[dict], error_message: Optional[str]).
        When valid, user_dict contains at minimum the 'id' (user UUID) field.
    """
    if not token or not isinstance(token, str) or not token.strip():
        return False, None, "Bearer token must be a non-empty string."

    supabase_url, supabase_key = get_supabase_config()
    if not supabase_url or not supabase_key:
        logger.error(
            "Supabase authentication cannot be verified: missing environment variables. "
            "SUPABASE_URL=%s, SUPABASE_PUBLISHABLE_KEY=%s",
            bool(supabase_url),
            bool(supabase_key),
        )
        return False, None, MISSING_CONFIG_ERROR

    try:
        # Call Supabase GoTrue Auth user endpoint
        # The apikey header provides the project context; the Authorization header provides the user session.
        resp = requests.get(
            f"{supabase_url}/auth/v1/user",
            headers={
                "Authorization": f"Bearer {token.strip()}",
                "apikey": supabase_key,
            },
            timeout=5.0,
        )

        if resp.status_code == 200:
            user_data = resp.json()
            if not isinstance(user_data, dict) or not user_data.get("id"):
                return False, None, "Token verification succeeded but user identity payload lacks 'id'."
            return True, user_data, None
        elif resp.status_code in (400, 401, 403):
            return False, None, "Invalid, expired, or revoked Supabase access token."
        else:
            logger.warning("Supabase auth verification returned HTTP %s", resp.status_code)
            return False, None, f"Supabase auth service returned unexpected status {resp.status_code}."
    except requests.Timeout:
        logger.error("Timeout connecting to Supabase Auth service.")
        return False, None, "Authentication service timed out. Please try again."
    except requests.RequestException as exc:
        logger.error("Network error during Supabase token verification: %s", type(exc).__name__)
        return False, None, "Failed to connect to Supabase authentication service."


def require_auth(f: Callable) -> Callable:
    """
    Flask route decorator that enforces mandatory Supabase authentication.
    
    Behavior:
        - Extracts 'Bearer <token>' from the Authorization header.
        - Validates the token using verify_supabase_token().
        - Sets g.current_user (full Supabase user dict) and g.current_user_id (verified UUID).
        - Returns HTTP 401 if missing, invalid, or expired.
        - Returns HTTP 503 if backend configuration is incomplete.
    """
    @functools.wraps(f)
    def decorated_function(*args: Any, **kwargs: Any) -> Any:
        auth_header = request.headers.get("Authorization")
        if not auth_header or not auth_header.startswith("Bearer "):
            return jsonify({
                "status": "error",
                "error_type": "UnauthorizedError",
                "message": "Authorization header is required with a valid Bearer token.",
            }), 401

        token = auth_header.split(" ", 1)[1].strip()
        if not token:
            return jsonify({
                "status": "error",
                "error_type": "UnauthorizedError",
                "message": "Bearer token must not be empty.",
            }), 401

        supabase_url, supabase_key = get_supabase_config()
        if not supabase_url or not supabase_key:
            return jsonify({
                "status": "error",
                "error_type": "ConfigurationError",
                "message": MISSING_CONFIG_ERROR,
            }), 503

        is_valid, user_data, err_msg = verify_supabase_token(token)
        if not is_valid or not user_data:
            return jsonify({
                "status": "error",
                "error_type": "UnauthorizedError",
                "message": err_msg or "Invalid or expired Supabase access token.",
            }), 401

        # Bind verified identity to Flask request context
        g.current_user = user_data
        g.current_user_id = user_data["id"]
        return f(*args, **kwargs)

    return decorated_function

