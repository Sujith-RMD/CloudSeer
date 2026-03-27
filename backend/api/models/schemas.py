"""Pydantic schemas for API responses."""

from __future__ import annotations

from pydantic import BaseModel


class MetricPoint(BaseModel):
    timestamp: str
    cpu: float | None = None
    cost_usd: float | None = None
