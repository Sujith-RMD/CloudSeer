# AI Context - ML

Date: March 28, 2026
Scope: Current ML logic, integration contract, and behavior caveats.

## 1) ML Role in CloudSeer

ML delivers two production capabilities:

- anomaly detection on resource telemetry and cost signals
- short-horizon cost forecasting for proactive risk alerts

Both are called directly by backend API routes.

## 2) Anomaly Detection Module

File: `ml/anomaly/isolation_forest.py`

Primary function: `detect_anomalies(metrics: list[dict]) -> list[dict]`

Input shape per metric item:

```json
{
  "resource_id": "i-...",
  "type": "ec2",
  "cpu": 2.1,
  "cost_usd": 0.023,
  "invocations": 0.0,
  "timestamp": "..."
}
```

Algorithm flow:

1. Group by `resource_id`.
2. Build feature matrix from `[cpu, cost_usd]`.
3. If fewer than 10 points, return normal result for that resource.
4. Train `IsolationForest(contamination=0.1, random_state=42)`.
5. Compute prediction and confidence from latest point.
6. Apply domain rules:
   - EC2 low-CPU idle override in recent window.
   - Classify into `idle_instance`, `runaway_function`, `cost_spike`, or `normal`.
7. Convert impact to monthly estimate (`cost_per_minute * 60 * 24 * 30`).

Current high-confidence idle rule behavior:

- The moving average for the last 10 points is evaluated. If average CPU < 20.0%, it overrides.
- For rule-detected idle EC2, confidence is forced into the `0.94-0.95` range.
- Cost impact is natively calculated dynamically based on a monthly roll-up (`cost_per_hour * 24 * 30`).
- Recommended action becomes `stop_instance`.

Output shape per resource:

```json
{
  "resource_id": "i-...",
  "is_anomaly": true,
  "anomaly_type": "idle_instance",
  "confidence": 0.94,
  "cost_impact_usd": 1.37,
  "recommended_action": "stop_instance",
  "claude_summary": "..."
}
```

## 3) Forecasting Module

File: `ml/forecasting/prophet_model.py`

Primary function: `train_and_forecast(historical_data, horizon_minutes=60)`

Core implementation:

1. Generate synthetic baseline history (`7 days`) from `synthetic_history.py`.
2. Convert real observations into Prophet schema (`ds`, `y`).
3. Concatenate synthetic + real data.
4. Deduplicate on timestamp and sort.
5. Train Prophet with:
   - `yearly_seasonality=False`
   - `weekly_seasonality=True`
   - `daily_seasonality=True`
   - `interval_width=0.8`
6. Forecast minute-level future points.
7. Emit `spike_warning` if forecast includes future point above sensitivity threshold.

Current spike sensitivity in code:

- triggers when `predicted_cost > current_avg * 1.2` (not 1.5)

Response shape:

```json
{
  "forecast": [
    {
      "timestamp": "2026-03-28T12:31:00Z",
      "predicted_cost": 0.02134,
      "lower": 0.01842,
      "upper": 0.02419
    }
  ],
  "spike_warning": true,
  "spike_at": "2026-03-28T13:02:00Z"
}
```

## 4) Synthetic History and Preprocessing

### Synthetic seed data

File: `ml/forecasting/synthetic_history.py`

- 7-day hourly series by default.
- Includes sinusoidal day pattern, weekend dampening, Gaussian noise, and minimum floor.

### Preprocessing utilities

File: `ml/pipeline/data_preprocessor.py`

- `preprocess_for_prophet(raw_cloudwatch_data)`
- `preprocess_for_isolation_forest(raw_metrics)`

These helpers exist and are reusable, though backend route flow currently builds inputs directly from store rows.

## 5) Backend Integration Points

- `/api/anomalies` -> `detect_anomalies(...)`
- `/api/forecast` -> `train_and_forecast(..., horizon_minutes=60)`

The API layer then reshapes outputs for frontend contracts.

## 6) Runtime Behavior Notes

1. Sparse resource histories (<10 points) return non-anomaly defaults.
2. Idle-EC2 rule can override weaker model signals and force anomaly classification.
3. Forecast model is trained on request; no persisted model lifecycle yet.
4. Anomaly summaries in final API may come from Anthropic call in backend route, with fallback strings when unavailable.

## 7) Dependencies

From `ml/requirements.txt`:

- `numpy==2.4.3`
- `pandas==3.0.1`
- `scikit-learn==1.8.0`
- `prophet==1.3.0`

Install:

```bash
cd ml
pip install -r requirements.txt
```

## 8) Known ML Limitations

1. No persisted model artifacts or warm cache path.
2. No benchmark/evaluation harness checked into runtime flow.
3. No drift monitoring metrics endpoint.
4. Feature set is intentionally narrow (mostly CPU + cost + optional invocations).

## 9) Next ML Priorities

1. Add evaluation fixtures and deterministic tests for anomaly edge cases.
2. Cache trained Prophet state for repeated route calls.
3. Add inference telemetry (latency, anomaly ratio, spike ratio).
4. Expand multivariate features and resource-specific detectors.
5. Formalize threshold calibration strategy by environment/profile.
