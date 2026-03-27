"""Remediation API route."""

from __future__ import annotations

from fastapi import APIRouter

router = APIRouter()


@router.post("/remediate")
def remediate():
    """Trigger a remediation action."""
    # TODO: implement remediation execution
    return {"success": False}
