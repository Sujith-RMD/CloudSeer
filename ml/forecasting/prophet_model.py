"""Prophet forecasting model with synthetic history seeding."""

from __future__ import annotations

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

    combined_df = pd.concat([synthetic_df, real_df], ignore_index=True)
    combined_df = combined_df.drop_duplicates(subset=["ds"]).sort_values("ds")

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

    current_avg = sum(d["cost_usd"] for d in historical_data) / len(historical_data) if historical_data else 0.0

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
        if row["yhat"] > 1.5 * current_avg and row["yhat_lower"] > current_avg: 
            if not spike_warning:
                spike_warning = True
                spike_at = utc_time.isoformat() + "Z"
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
