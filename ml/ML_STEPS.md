# ML Steps - CloudSeer

Follow this in order. Do not skip steps.

## Scope (your files only)
- ml/forecasting/synthetic_history.py
- ml/forecasting/prophet_model.py
- ml/anomaly/isolation_forest.py
- ml/pipeline/data_preprocessor.py
- ml/requirements.txt

## Step-by-step

### Step 1 - Sync requirements
1) Update ml/requirements.txt to include:
   - prophet
   - scikit-learn
   - pandas
   - numpy
   - anthropic
2) Install deps in a fresh venv.

### Step 2 - Synthetic history
1) Implement generate_synthetic_history() in ml/forecasting/synthetic_history.py
2) Include weekend_factor as in the ML context.
3) Quick check:
   - returns a DataFrame with columns ds, y
   - length == days * 24

### Step 3 - Prophet forecast
1) Implement train_and_forecast() in ml/forecasting/prophet_model.py
2) Concatenate synthetic + real data, drop duplicates, sort by ds.
3) Return forecast list + spike_warning + spike_at.
4) Quick check:
   - with 24 points of mock data, output has 6 forecast points.

### Step 4 - Data preprocessor
1) Implement preprocess_for_prophet() in ml/pipeline/data_preprocessor.py
2) Implement preprocess_for_isolation_forest() in same file.
3) Quick check:
   - outputs expected types and shapes.

### Step 5 - Isolation Forest core
1) Implement detect_anomalies() in ml/anomaly/isolation_forest.py
2) Group by resource_id.
3) Require >= 10 points for anomaly detection.
4) Use IsolationForest and pick the latest point to score.

### Step 6 - Anomaly classification
1) Implement _classify() to return:
   - idle_instance (cpu < 5% sustained)
   - runaway_function (invocations > 10x average)
   - cost_spike (cost > 3x average)
2) Return recommended_action and cost_impact_usd.

### Step 7 - Claude summaries
1) Implement _generate_claude_summary() with anthropic client.
2) Fallback to a safe static message on API errors.
3) Never let API failure crash the response.

### Step 8 - Smoke tests
1) Run the idle EC2 mock test from your ML context.
2) Run the Prophet mock test.
3) Confirm confidence >= 0.85 for idle_instance.

### Step 9 - Hand-off
1) Tell backend owner the functions are ready:
   - ml.forecasting.prophet_model.train_and_forecast
   - ml.anomaly.isolation_forest.detect_anomalies

## Guardrails
- Do NOT touch backend/, frontend/, design/.
- Do NOT rename exported functions or change I/O shapes.
- Keep cost constants identical to backend/aws/cost_estimator.py
