"""Anomalies API route."""

from __future__ import annotations

from fastapi import APIRouter

router = APIRouter()


@router.get("/anomalies")
def get_anomalies():
    """Return detected anomalies."""
    # TODO: implement anomalies response
    return {"anomalies": []}
