"""Prophet forecasting model with synthetic history seeding."""

from __future__ import annotations

from datetime import datetime, timezone

import pandas as pd
from prophet import Prophet

from .synthetic_history import generate_synthetic_history


def train_and_forecast(historical_data: list[dict], horizon_minutes: int = 60) -> dict:
    """Train Prophet on synthetic + real data and forecast the next minutes.

    historical_data: [{"timestamp": "2024-01-01T10:00:00Z", "cost_usd": 0.023}, ...]
    Returns: {
        "forecast": [{"timestamp": ..., "predicted_cost": ..., "lower": ..., "upper": ...}],
        "spike_warning": bool,
        "spike_at": str | None
    }
    """
    synthetic_df = generate_synthetic_history(days=7)

    real_df = pd.DataFrame(
        [
            {
                "ds": pd.to_datetime(d["timestamp"], utc=True).tz_convert(None),
                "y": d["cost_usd"],
            }
            for d in historical_data
        ]
    )

    # Aggregate real_df by timestamp by summing the cost (handles multiple resources)
    real_df = real_df.groupby("ds", as_index=False).sum()

    combined_df = pd.concat([synthetic_df, real_df], ignore_index=True)
    # Don't arbitrarily drop real data duplicates, though after groupby they shouldn't exist in real_df
    # Just in case synthetic overlaps with real, drop synthetic duplicates keeping the real ones (which are last)
    combined_df = combined_df.drop_duplicates(subset=["ds"], keep='last').sort_values("ds")

    model = Prophet(
        yearly_seasonality=False,
        weekly_seasonality=True,
        daily_seasonality=True,
        interval_width=0.8,
    )
    model.fit(combined_df)

    future = model.make_future_dataframe(periods=horizon_minutes, freq="min")
    forecast_df = model.predict(future).tail(horizon_minutes)

    current_avg = combined_df["y"].tail(24).mean()

    forecast_list = []
    spike_warning = False
    spike_at = None

    current_avg = real_df["y"].mean() if not real_df.empty else 0.0

    for _, row in forecast_df.iterrows():
        # Predicts in naive UTC, format as UTC ISO8601
        utc_time = row["ds"]
        forecast_list.append(
            {
                "timestamp": utc_time.isoformat() + "Z",
                "predicted_cost": round(row["yhat"], 5),
                "lower": round(row["yhat_lower"], 5),
                "upper": round(row["yhat_upper"], 5),
            }
        )

    spike_at_candidates = [
        row["timestamp"]
        for row in forecast_list
        if row["predicted_cost"] > current_avg * 1.2  # more sensitive
    ]

    now = datetime.now(timezone.utc)
    future_spikes = [
        ts
        for ts in spike_at_candidates
        if datetime.fromisoformat(ts.replace("Z", "+00:00")) > now
    ]
    spike_at = future_spikes[0] if future_spikes else None
    spike_warning = spike_at is not None
    return {"forecast": forecast_list, "spike_warning": spike_warning, "spike_at": spike_at}


def fit_prophet_model(history: pd.DataFrame) -> Prophet:
    """Fit Prophet on history DataFrame with columns ds, y."""
    model = Prophet(
        yearly_seasonality=False,
        weekly_seasonality=True,
        daily_seasonality=True,
        interval_width=0.8,
    )
    model.fit(history)
    return model


def make_forecast(model: Prophet, periods: int = 6, freq: str = "h") -> pd.DataFrame:
    """Create a forecast DataFrame for the next periods."""
    future = model.make_future_dataframe(periods=periods, freq=freq)
    return model.predict(future).tail(periods)
