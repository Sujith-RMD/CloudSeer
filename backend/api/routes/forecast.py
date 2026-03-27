"""Forecast API route."""

from __future__ import annotations

from fastapi import APIRouter

router = APIRouter()


@router.get("/forecast")
def get_forecast(resource_id: str | None = None):
    """Return forecast data for a resource."""
    # TODO: implement forecast response
    return {"resource_id": resource_id, "forecast": []}
