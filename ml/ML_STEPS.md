# ML Steps - Current State and Next Execution Plan

Date: March 28, 2026
Purpose: Practical checklist of what ML already does in production path and what to execute next.

## 1) Completed and In Runtime Use

### Step 1 - Environment and Dependencies

Installed in `ml/requirements.txt`:

- `numpy==2.4.3`
- `pandas==3.0.1`
- `scikit-learn==1.8.0`
- `prophet==1.3.0`

### Step 2 - Synthetic Baseline Generator

Implemented in `ml/forecasting/synthetic_history.py`:

- hourly synthetic history generation
- sinusoidal daily profile
- weekend dampening
- Gaussian noise
- minimum floor clamp

### Step 3 - Forecasting Pipeline

Implemented in `ml/forecasting/prophet_model.py`:

- synthetic + real history merge
- Prophet fit per route call
- minute-level horizon generation
- spike warning and spike timestamp derivation

### Step 4 - Anomaly Detection Pipeline

Implemented in `ml/anomaly/isolation_forest.py`:

- resource grouping
- feature extraction (`cpu`, `cost_usd`)
- Isolation Forest detection
- idle-instance rule override
- anomaly type classification
- action recommendation output

### Step 5 - Data Preprocessing Utilities

Implemented in `ml/pipeline/data_preprocessor.py`:

- CloudWatch datapoints to Prophet input converter
- metrics list to ndarray feature converter

## 2) Live Integration Status

- Backend route `/api/forecast` calls `train_and_forecast()`.
- Backend route `/api/anomalies` calls `detect_anomalies()`.
- Frontend consumes these route outputs in dashboard and anomaly surfaces.

This is production app-path ML, not notebook-only experimentation.

## 3) Behavioral Notes to Remember

1. Fewer than 10 points for a resource -> anomaly detector returns normal state.
2. Idle EC2 heuristic can force anomaly and increase confidence to high band.
3. Forecast retrains on each request (no cache/model artifact path yet).
4. API-level anomaly summary may be enriched by backend Anthropic call with fallback text.

## 4) Quick Validation Checklist

1. Start backend and wait for metric ingestion cycles.
2. Call `GET /api/metrics` and confirm new rows are appearing.
3. Call `GET /api/forecast` and confirm `forecast` list + spike fields.
4. Call `GET /api/anomalies` and confirm anomaly filtering and payload fields.
5. Validate frontend dashboard updates within 10-second polling cadence.

## 5) Next Execution Backlog

### Priority A (stability and observability)

1. (DONE) Tuned anomaly threshold moving average to correctly flag < 20% CPU over last 10 points.
2. Add tests for forecast response shape and spike threshold behavior.
3. Add inference timing and error metrics logging.

### Priority B (performance)

1. Add forecast model cache strategy.
2. Avoid full retrain on every forecast request when feasible.

### Priority C (model quality)

1. Add richer multivariate features (network, memory, IO where available).
2. Add calibration utilities for anomaly confidence and action thresholds.
3. Build offline evaluation fixtures and benchmark script.

## 6) Guardrails for Future Changes

- Keep exported function signatures stable to avoid backend import breakage.
- Keep API response keys backward compatible for frontend components.
- Avoid adding blocking remote calls in hot inference paths.
- Maintain deterministic fallback behavior when external dependencies fail.
