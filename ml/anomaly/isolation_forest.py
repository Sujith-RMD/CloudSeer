"""Isolation Forest anomaly detection for cost spikes and idle resources."""

from __future__ import annotations

import pandas as pd


def detect_anomalies(window: pd.DataFrame) -> pd.DataFrame:
    """Detect anomalies from a rolling window of metrics.

    Expected columns: cpu, estimated_cost, invocation_count.
    """
    # TODO: implement Isolation Forest pipeline
    raise NotImplementedError
