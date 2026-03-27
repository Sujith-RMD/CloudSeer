"""FastAPI entrypoint."""

from __future__ import annotations

from fastapi import FastAPI

from .routes import anomalies, forecast, metrics, remediate

app = FastAPI(title="CloudSeer API")

app.include_router(metrics.router, prefix="/api")
app.include_router(forecast.router, prefix="/api")
app.include_router(anomalies.router, prefix="/api")
app.include_router(remediate.router, prefix="/api")
