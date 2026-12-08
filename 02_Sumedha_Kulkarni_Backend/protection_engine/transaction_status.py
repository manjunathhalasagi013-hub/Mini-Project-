"""
FraudShield AI – Transaction Status Lifecycle Management
Author: Sumedha Kulkarni (Backend Developer), Satvik Kulkarni (ML Developer & Coordinator)
Module: 02_Sumedha_Kulkarni_Backend/protection_engine/transaction_status.py

Purpose:
    Defines the valid transaction statuses and enforces a deterministic Finite State Machine (FSM).
    Validates state transitions, prevents unauthorized or illegal lifecycle jumps (e.g.,
    preventing a reported unauthorized transaction from silently becoming approved), and
    maintains an audited state history.
"""

from enum import Enum
from typing import Dict, Set


class TransactionStatus(str, Enum):
    """
    Standardized lifecycle statuses for transactions evaluated within FraudShield AI.
    Inherits from str for seamless JSON serialization and dictionary lookup.
    """
    RECEIVED = "RECEIVED"
    ANALYZED = "ANALYZED"
    APPROVED = "APPROVED"
    PENDING_VERIFICATION = "PENDING_VERIFICATION"
    USER_CONFIRMED = "USER_CONFIRMED"
    HELD_FOR_REVIEW = "HELD_FOR_REVIEW"
    REPORTED_UNAUTHORIZED = "REPORTED_UNAUTHORIZED"
    UNDER_REVIEW = "UNDER_REVIEW"
    CLOSED = "CLOSED"

    def __str__(self) -> str:
        return self.value


class InvalidStatusTransitionError(ValueError):
    """Raised when an illegal or unsupported transaction lifecycle transition is attempted."""
    pass


# Deterministic Finite State Machine (FSM) defining all permitted lifecycle transitions.
# Any transition not explicitly listed in this table is strictly forbidden.
ALLOWED_STATUS_TRANSITIONS: Dict[str, Set[str]] = {
    TransactionStatus.RECEIVED.value: {
        TransactionStatus.ANALYZED.value,
    },
    TransactionStatus.ANALYZED.value: {
        TransactionStatus.APPROVED.value,
        TransactionStatus.PENDING_VERIFICATION.value,
        TransactionStatus.HELD_FOR_REVIEW.value,
    },
    TransactionStatus.APPROVED.value: {
        TransactionStatus.CLOSED.value,
    },
    TransactionStatus.PENDING_VERIFICATION.value: {
        TransactionStatus.USER_CONFIRMED.value,
        TransactionStatus.REPORTED_UNAUTHORIZED.value,
        TransactionStatus.HELD_FOR_REVIEW.value,  # Escalation upon new threat telemetry
    },
    TransactionStatus.USER_CONFIRMED.value: {
        TransactionStatus.UNDER_REVIEW.value,      # High-risk confirmations stay under analyst review
        TransactionStatus.CLOSED.value,
    },
    TransactionStatus.HELD_FOR_REVIEW.value: {
        TransactionStatus.USER_CONFIRMED.value,    # User claims they authorized it (ML assessment preserved)
        TransactionStatus.REPORTED_UNAUTHORIZED.value,
        TransactionStatus.UNDER_REVIEW.value,
    },
    TransactionStatus.REPORTED_UNAUTHORIZED.value: {
        TransactionStatus.UNDER_REVIEW.value,      # Must transition to SecOps investigation
        # Note: REPORTED_UNAUTHORIZED can NEVER transition to APPROVED!
    },
    TransactionStatus.UNDER_REVIEW.value: {
        TransactionStatus.CLOSED.value,            # Once investigation completes, transaction closes
    },
    TransactionStatus.CLOSED.value: set(),         # Terminal lifecycle state; no further transitions allowed
}


def is_valid_transition(current_status: str, new_status: str) -> bool:
    """
    Checks if a transition between two statuses is permitted by the lifecycle FSM.

    Args:
        current_status: The current status string or TransactionStatus.
        new_status: The desired target status string or TransactionStatus.

    Returns:
        bool: True if allowed, False otherwise.
    """
    curr = str(current_status)
    target = str(new_status)
    allowed_targets = ALLOWED_STATUS_TRANSITIONS.get(curr, set())
    return target in allowed_targets


def validate_status_transition(current_status: str, new_status: str) -> None:
    """
    Validates that a requested status transition is allowed by the lifecycle FSM.

    Args:
        current_status: The current status string or TransactionStatus.
        new_status: The desired target status string or TransactionStatus.

    Raises:
        InvalidStatusTransitionError: If the transition is illegal or unknown.
    """
    curr = str(current_status)
    target = str(new_status)

    valid_statuses = {s.value for s in TransactionStatus}
    if curr not in valid_statuses:
        raise InvalidStatusTransitionError(
            f"Unknown source status '{curr}'. Valid statuses are: {sorted(valid_statuses)}"
        )
    if target not in valid_statuses:
        raise InvalidStatusTransitionError(
            f"Unknown target status '{target}'. Valid statuses are: {sorted(valid_statuses)}"
        )

    if not is_valid_transition(curr, target):
        allowed = sorted(ALLOWED_STATUS_TRANSITIONS.get(curr, set()))
        allowed_str = ", ".join(f"'{s}'" for s in allowed) if allowed else "None (Terminal State)"
        raise InvalidStatusTransitionError(
            f"Illegal status transition from '{curr}' to '{target}'. "
            f"Permitted next statuses from '{curr}': [{allowed_str}]."
        )

