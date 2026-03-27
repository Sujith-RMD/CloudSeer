# AI Context — Person 1: ML Engineer
### CloudSeer Hackathon | Your folder: `ml/`

---

## Your Role
You are building the brain of CloudSeer. You own everything inside `ml/`.
You do NOT touch `backend/`, `frontend/`, or `design/`.
Your code gets **called by the backend** via Python imports.

---

## ⚠️ Critical Changes From Original Plan (Read First)

### 1. Cost data is estimated — not from Cost Explorer
AWS Cost Explorer has a 24-hour lag and is useless for live demos.
The backend computes `cost_usd` in real time from CloudWatch metrics using pricing constants.
Your ML code receives this estimated `cost_usd` field — treat it as ground truth.

### 2. Prophet needs synthetic seeding — our account is brand new
Prophet requires 2+ weeks of historical data to learn seasonality. We have none.
You must generate 7 days of synthetic history and prepend it to real data before fitting.
This is standard practice. See `ml/forecasting/synthetic_history.py` below.

### 3. Build order is strict — Isolation Forest FIRST
- **Hours 0–3:** Isolation Forest only. This is the demo's climax moment. De-risk it.
- **Hours 3–6:** Prophet with synthetic seeding on top.

### 4. You generate the claude_summary field
The `/api/anomalies` response includes a `claude_summary` plain-English string.
You generate this by calling the Claude API from within `detect_anomalies()`.
See the section below for exact implementation.

---

## What You're Building

### File 1: `ml/forecasting/synthetic_history.py` ← Build This First Within Forecasting
Generates 7 days of realistic synthetic AWS cost data to seed Prophet.

```python
import pandas as pd
import numpy as np
from datetime import datetime

def generate_synthetic_history(days: int = 7) -> pd.DataFrame:
    """
    Generates realistic AWS cost history to seed Prophet.
    Pattern: low overnight (~$0.015/hr), peaks business hours (~$0.032/hr).
    Returns a Prophet-ready DataFrame with columns: ds, y
    """
    timestamps = pd.date_range(
        end=datetime.utcnow(), periods=days * 24, freq='h'
    )
    costs = []
    for ts in timestamps:
        base = 0.020
        # Sine wave peaks ~2pm, troughs ~2am
        hour_factor = 1 + 0.4 * np.sin((ts.hour - 6) * np.pi / 12)
        # Weekends slightly lower
        weekend_factor = 0.75 if ts.dayofweek >= 5 else 1.0
        noise = np.random.normal(0, 0.002)
        costs.append(max(0.010, base * hour_factor * weekend_factor + noise))

    return pd.DataFrame({"ds": timestamps, "y": costs})
```

---

### File 2: `ml/forecasting/prophet_model.py`
Uses Facebook Prophet to predict cloud costs 6 hours into the future.

**Input:** List of `(timestamp, cost_usd)` tuples from real CloudWatch data
**Output:** Forecast for next 6 hours with `predicted`, `lower`, `upper` bounds + `spike_warning` boolean

```python
import pandas as pd
from prophet import Prophet
from ml.forecasting.synthetic_history import generate_synthetic_history

# Do NOT change function signature — backend imports this exactly
def train_and_forecast(historical_data: list[dict], horizon_hours: int = 6) -> dict:
    """
    historical_data: [{"timestamp": "2024-01-01T10:00:00Z", "cost_usd": 0.023}, ...]
    Returns: {
        "forecast": [{"timestamp": ..., "predicted_cost": ..., "lower": ..., "upper": ...}],
        "spike_warning": bool,
        "spike_at": str | None
    }
    """
    # Step 1: Build synthetic seed (7 days)
    synthetic_df = generate_synthetic_history(days=7)

    # Step 2: Convert real data to Prophet format
    real_df = pd.DataFrame([
        {"ds": pd.to_datetime(d["timestamp"]), "y": d["cost_usd"]}
        for d in historical_data
    ])

    # Step 3: Concatenate — synthetic first, real on top
    combined_df = pd.concat([synthetic_df, real_df], ignore_index=True)
    combined_df = combined_df.drop_duplicates(subset=["ds"]).sort_values("ds")

    # Step 4: Fit Prophet
    model = Prophet(
        yearly_seasonality=False,
        weekly_seasonality=True,
        daily_seasonality=True,
        interval_width=0.8
    )
    model.fit(combined_df)

    # Step 5: Forecast
    future = model.make_future_dataframe(periods=horizon_hours, freq='h')
    forecast_df = model.predict(future).tail(horizon_hours)

    current_avg = combined_df["y"].tail(24).mean()

    forecast_list = []
    spike_warning = False
    spike_at = None

    for _, row in forecast_df.iterrows():
        forecast_list.append({
            "timestamp": row["ds"].isoformat() + "Z",
            "predicted_cost": round(row["yhat"], 5),
            "lower": round(row["yhat_lower"], 5),
            "upper": round(row["yhat_upper"], 5),
        })
        # Spike = forecast AND lower bound both exceed 1.5x average
        if row["yhat"] > 1.5 * current_avg and row["yhat_lower"] > current_avg:
            if not spike_warning:
                spike_warning = True
                spike_at = row["ds"].isoformat() + "Z"

    return {
        "forecast": forecast_list,
        "spike_warning": spike_warning,
        "spike_at": spike_at
    }
```

---

### File 3: `ml/anomaly/isolation_forest.py` ← Build This First (Hours 0–3)
Uses scikit-learn Isolation Forest to detect cost anomalies in real time.

```python
import numpy as np
from sklearn.ensemble import IsolationForest
import anthropic
import os

# Cost estimation constants — keep in sync with backend/aws/cost_estimator.py
EC2_COST_PER_HOUR = 0.0116
LAMBDA_COST_PER_GB_SECOND = 0.0000166667
S3_COST_PER_GB = 0.023

# Do NOT change function signature — backend imports this exactly
def detect_anomalies(metrics: list[dict]) -> list[dict]:
    """
    metrics: [{"resource_id": "i-0abc123", "type": "ec2", "cpu": 2.1,
               "cost_usd": 0.023, "timestamp": "..."}]
    Returns: [
        {
            "resource_id": str,
            "is_anomaly": bool,
            "anomaly_type": "idle_instance" | "cost_spike" | "runaway_function" | "normal",
            "confidence": float,
            "cost_impact_usd": float,
            "recommended_action": str | None,
            "claude_summary": str
        }
    ]
    """
    if not metrics:
        return []

    results = []

    # Group by resource_id
    from collections import defaultdict
    grouped = defaultdict(list)
    for m in metrics:
        grouped[m["resource_id"]].append(m)

    for resource_id, resource_metrics in grouped.items():
        resource_type = resource_metrics[0].get("type", "ec2")

        # Build feature matrix
        features = np.array([
            [m.get("cpu", 0), m.get("cost_usd", 0)]
            for m in resource_metrics
        ])

        # Need at least 10 points for meaningful detection
        if len(features) < 10:
            results.append(_normal_result(resource_id))
            continue

        clf = IsolationForest(contamination=0.1, random_state=42)
        clf.fit(features)
        scores = clf.decision_function(features)
        predictions = clf.predict(features)

        # Use the latest reading
        latest = resource_metrics[-1]
        latest_pred = predictions[-1]
        latest_score = scores[-1]
        confidence = float(np.clip(1 - (latest_score + 0.5), 0, 1))

        is_anomaly = latest_pred == -1
        anomaly_type, recommended_action, cost_impact = _classify(
            latest, resource_type, is_anomaly, resource_metrics
        )

        summary = _generate_claude_summary(
            resource_id, resource_type, anomaly_type,
            confidence, cost_impact, recommended_action, latest
        ) if is_anomaly else "Resource is operating within normal parameters."

        results.append({
            "resource_id": resource_id,
            "is_anomaly": is_anomaly,
            "anomaly_type": anomaly_type,
            "confidence": round(confidence, 3),
            "cost_impact_usd": round(cost_impact, 4),
            "recommended_action": recommended_action,
            "claude_summary": summary
        })

    return results


def _classify(latest: dict, resource_type: str, is_anomaly: bool, all_metrics: list) -> tuple:
    """Returns (anomaly_type, recommended_action, cost_impact_usd)"""
    if not is_anomaly:
        return "normal", None, 0.0

    cpu = latest.get("cpu", 0)
    cost = latest.get("cost_usd", 0)
    invocations = latest.get("invocations", 0)

    avg_invocations = np.mean([m.get("invocations", 0) for m in all_metrics])

    if resource_type == "ec2" and cpu < 5.0:
        idle_minutes = sum(1 for m in all_metrics if m.get("cpu", 0) < 5.0)
        return "idle_instance", "stop_instance", cost * idle_minutes / 60

    if resource_type == "lambda" and avg_invocations > 0 and invocations > avg_invocations * 10:
        return "runaway_function", "limit_concurrency", cost * 2

    if cost > np.mean([m.get("cost_usd", 0) for m in all_metrics]) * 3:
        return "cost_spike", "alert_only", cost

    return "cost_spike", "alert_only", cost


def _normal_result(resource_id: str) -> dict:
    return {
        "resource_id": resource_id,
        "is_anomaly": False,
        "anomaly_type": "normal",
        "confidence": 0.0,
        "cost_impact_usd": 0.0,
        "recommended_action": None,
        "claude_summary": "Resource is operating within normal parameters."
    }


def _generate_claude_summary(
    resource_id, resource_type, anomaly_type,
    confidence, cost_impact, recommended_action, latest
) -> str:
    """Calls Claude API to generate a plain-English anomaly explanation."""
    try:
        client = anthropic.Anthropic(api_key=os.environ["ANTHROPIC_API_KEY"])

        idle_mins = int(latest.get("idle_duration_minutes", 0)) or "unknown number of"
        monthly_est = round(cost_impact * 24 * 30, 2)

        prompt = f"""You are a cloud cost intelligence assistant. Generate a concise 1-2 sentence plain-English summary of this cloud anomaly for an operations dashboard. Be specific with numbers. Do not use markdown.

Resource: {resource_id} ({resource_type})
Anomaly type: {anomaly_type}
Confidence: {round(confidence * 100)}%
Estimated cost impact: ${cost_impact:.4f}/hr
Recommended action: {recommended_action}
Current CPU: {latest.get('cpu', 'N/A')}%
Monthly projection if unresolved: ${monthly_est}"""

        message = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=120,
            messages=[{"role": "user", "content": prompt}]
        )
        return message.content[0].text.strip()

    except Exception as e:
        # Fallback — never let Claude API failure break the response
        type_msgs = {
            "idle_instance": f"{resource_id} has been idle. Estimated waste: ${cost_impact:.2f}/hr.",
            "runaway_function": f"{resource_id} is running abnormally high invocations. Concurrency limit recommended.",
            "cost_spike": f"{resource_id} is experiencing unexpected cost spike. Manual review advised.",
        }
        return type_msgs.get(anomaly_type, f"Anomaly detected on {resource_id}.")
```

---

### File 4: `ml/pipeline/data_preprocessor.py`
Converts raw AWS CloudWatch JSON → formats Prophet and Isolation Forest expect.

```python
import numpy as np

def preprocess_for_prophet(raw_cloudwatch_data: dict) -> list[dict]:
    """Converts AWS CloudWatch Datapoints to Prophet-ready list."""
    points = raw_cloudwatch_data.get("Datapoints", [])
    return [
        {
            "timestamp": p["Timestamp"].isoformat() + "Z",
            "cost_usd": p.get("cost_usd", 0.0)   # already estimated by backend
        }
        for p in sorted(points, key=lambda x: x["Timestamp"])
    ]

def preprocess_for_isolation_forest(raw_metrics: list[dict]) -> np.ndarray:
    """Converts metrics list to numpy array for sklearn."""
    return np.array([
        [m.get("cpu", 0.0), m.get("cost_usd", 0.0), m.get("invocations", 0.0)]
        for m in raw_metrics
    ])
```

---

## Cost Estimation Constants (Keep In Sync With Backend)

```python
# These must match backend/aws/cost_estimator.py exactly
EC2_COST_PER_HOUR    = 0.0116         # t2.micro us-east-1
LAMBDA_COST_PER_GB_S = 0.0000166667   # per GB-second
S3_COST_PER_GB       = 0.023          # per GB stored per month
```

---

## Anomaly Types Reference

| Type | Signal | Action |
|------|--------|--------|
| `idle_instance` | EC2 CPU < 5% sustained | `stop_instance` |
| `runaway_function` | Lambda invocations > 10x average | `limit_concurrency` |
| `cost_spike` | Cost > 3x forecasted average | `alert_only` |
| `unused_storage` | S3 0 reads for 24h | `tag_for_review` |

---

## Setup

```bash
cd ml/
pip install prophet scikit-learn pandas numpy anthropic
```

`ml/requirements.txt`:
```
prophet==1.1.5
scikit-learn==1.3.0
pandas==2.0.3
numpy==1.24.3
anthropic>=0.20.0
```

---

## Testing Without AWS

```python
# Quick smoke test for Isolation Forest
mock_metrics = [
    {"resource_id": "i-0abc123", "type": "ec2", "cpu": 2.1, "cost_usd": 0.023, "timestamp": f"2024-01-07T14:{i:02d}:00Z"}
    for i in range(30)  # 30 minutes of idle CPU
]
results = detect_anomalies(mock_metrics)
assert results[0]["anomaly_type"] == "idle_instance"
assert results[0]["confidence"] >= 0.85
print("Isolation Forest: PASS")

# Quick smoke test for Prophet
from ml.forecasting.prophet_model import train_and_forecast
mock_historical = [
    {"timestamp": f"2024-01-07T{h:02d}:00:00Z", "cost_usd": 0.02 + 0.002 * (h % 8)}
    for h in range(24)
]
result = train_and_forecast(mock_historical)
assert "forecast" in result
assert len(result["forecast"]) == 6
print("Prophet: PASS")
```

---

## Integration Point

Once your functions work, tell Person 2 (backend). They import your code like this:

```python
from ml.forecasting.prophet_model import train_and_forecast
from ml.anomaly.isolation_forest import detect_anomalies
```

**Never rename the functions. Never change the input/output schemas.**

---

## Deliverable Checklist

- [ ] `synthetic_history.py` — generates 7-day realistic DataFrame
- [ ] `isolation_forest.py` — `detect_anomalies()` returns correct schema including `claude_summary`
- [ ] `prophet_model.py` — `train_and_forecast()` uses synthetic seed, returns forecast + spike_warning
- [ ] `data_preprocessor.py` — both preprocess functions work
- [ ] `requirements.txt` — all deps listed including `anthropic`
- [ ] Isolation Forest smoke test passes with `confidence >= 0.85` on idle EC2 mock data
- [ ] Prophet smoke test passes — returns 6-point forecast
- [ ] Told Person 2 (backend) your code is ready to integrate
