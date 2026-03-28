"""Forecast API route."""

from __future__ import annotations

from fastapi import APIRouter

from ml.forecasting.prophet_model import train_and_forecast

from backend.db.timeseries_store import TimeSeriesStore

router = APIRouter()
store = TimeSeriesStore()


@router.get("/forecast")
def get_forecast(resource_id: str | None = None):
    """Return forecast data for a resource."""
    rows = store.get_all()
    historical_data = []

    for row in rows:
        if resource_id and row["resource_id"] != resource_id:
            continue
        if row["timestamp"] is None or row["cost_usd"] is None:
            continue
        historical_data.append(
            {
                "timestamp": row["timestamp"],
                "cost_usd": float(row["cost_usd"]),
            }
        )

    if not historical_data:
        return {"resource_id": resource_id, "forecast": [], "spike_warning": False, "spike_at": None}

    result = train_and_forecast(historical_data, horizon_minutes=60)
    return {"resource_id": resource_id, **result}
