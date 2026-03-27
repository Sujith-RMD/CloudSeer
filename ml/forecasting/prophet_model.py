"""Prophet forecasting model with synthetic history seeding."""

from __future__ import annotations

from typing import Optional

import pandas as pd


def fit_prophet_model(history: pd.DataFrame):
    """Fit Prophet on history DataFrame with columns ds, y.

    Returns a fitted model. Implementation to be filled by ML owner.
    """
    # TODO: implement Prophet fitting
    raise NotImplementedError


def make_forecast(model, periods: int = 6, freq: str = "h") -> pd.DataFrame:
    """Create a forecast DataFrame for the next periods.

    Returns DataFrame with timestamp and bounds.
    """
    # TODO: implement forecast generation
    raise NotImplementedError
