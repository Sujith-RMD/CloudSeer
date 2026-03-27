"""Metrics API route."""

from __future__ import annotations

from fastapi import APIRouter

router = APIRouter()


@router.get("/metrics")
def get_metrics():
    """Return latest metrics and cost estimates."""
    # TODO: implement metrics response
    return {"resources": []}
