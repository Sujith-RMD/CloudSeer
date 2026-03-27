"""Generate synthetic cost history for Prophet cold start."""

from __future__ import annotations

from datetime import datetime

import numpy as np
import pandas as pd


def generate_synthetic_history(days: int = 7) -> pd.DataFrame:
    """Generate realistic AWS cost history to seed Prophet."""
    timestamps = pd.date_range(end=datetime.utcnow(), periods=days * 24, freq="h")
    costs = []
    for ts in timestamps:
        base = 0.020
        hour_factor = 1 + 0.4 * np.sin((ts.hour - 6) * np.pi / 12)
        weekend_factor = 0.75 if ts.dayofweek >= 5 else 1.0
        noise = np.random.normal(0, 0.002)
        costs.append(max(0.010, base * hour_factor * weekend_factor + noise))
    return pd.DataFrame({"ds": timestamps, "y": costs})
