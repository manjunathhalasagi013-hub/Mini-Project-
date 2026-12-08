"""
FraudShield AI – Step 16: Fraud Protection & Response Engine
Author: Sumedha Kulkarni (Backend Developer), Satvik Kulkarni (ML Developer & Coordinator)
Module: 02_Sumedha_Kulkarni_Backend/protection_engine/__init__.py

Purpose:
    Exposes the public interface for the Fraud Protection & Response Engine.
    Works alongside the existing ML detection service to evaluate transaction risk,
    recommend protective actions, enforce a deterministic transaction lifecycle FSM,
    and manage simulated security incident dockets.

Academic Prototype Disclaimer:
    FraudShield AI is an academic demonstration prototype. It does not perform live
    banking clearance, automated account freezes, or real payment gateway interventions.
    All protective decisions and incidents are simulated advisory actions.
"""

from .transaction_status import (
    TransactionStatus,
    ALLOWED_STATUS_TRANSITIONS,
    InvalidStatusTransitionError,
    validate_status_transition,
    is_valid_transition,
)

from .risk_policy import (
    RiskLevel,
    ProtectionAction,
    UserAction,
    DEFAULT_RISK_THRESHOLDS,
    RiskPolicy,
    LOW_RISK_MESSAGE,
    MEDIUM_RISK_MESSAGE,
    HIGH_RISK_MESSAGE,
    UNAUTHORIZED_REPORT_MESSAGE,
)

from .incident_service import (
    IncidentType,
    IncidentStatus,
    SecurityIncident,
    IncidentService,
    get_incident_service,
)

from .protection_service import (
    ProtectionService,
    get_protection_service,
)

from .auth import (
    require_auth,
    verify_supabase_token,
    get_supabase_config,
)

__all__ = [
    # Status Management
    "TransactionStatus",
    "ALLOWED_STATUS_TRANSITIONS",
    "InvalidStatusTransitionError",
    "validate_status_transition",
    "is_valid_transition",
    # Risk Policy
    "RiskLevel",
    "ProtectionAction",
    "UserAction",
    "DEFAULT_RISK_THRESHOLDS",
    "RiskPolicy",
    "LOW_RISK_MESSAGE",
    "MEDIUM_RISK_MESSAGE",
    "HIGH_RISK_MESSAGE",
    "UNAUTHORIZED_REPORT_MESSAGE",
    # Incident Management
    "IncidentType",
    "IncidentStatus",
    "SecurityIncident",
    "IncidentService",
    "get_incident_service",
    # Protection Service
    "ProtectionService",
    "get_protection_service",
    # Authentication & Access Control
    "require_auth",
    "verify_supabase_token",
    "get_supabase_config",
]

