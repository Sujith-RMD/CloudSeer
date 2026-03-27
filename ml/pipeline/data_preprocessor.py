"""Preprocess raw metrics into ML-ready features."""

from __future__ import annotations

import numpy as np


def preprocess_for_prophet(raw_cloudwatch_data: dict) -> list[dict]:
    """Convert AWS CloudWatch datapoints to Prophet-ready list."""
    points = raw_cloudwatch_data.get("Datapoints", [])
    return [
        {
            "timestamp": p["Timestamp"].isoformat() + "Z",
            "cost_usd": p.get("cost_usd", 0.0),
        }
        for p in sorted(points, key=lambda x: x["Timestamp"])
    ]


def preprocess_for_isolation_forest(raw_metrics: list[dict]) -> np.ndarray:
    """Convert metrics list to numpy array for sklearn."""
    return np.array(
        [
            [m.get("cpu", 0.0), m.get("cost_usd", 0.0), m.get("invocations", 0.0)]
            for m in raw_metrics
        ]
    )
