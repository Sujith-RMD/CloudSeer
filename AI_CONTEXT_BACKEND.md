# AI Context - Backend

Date: March 28, 2026
Scope: Code-accurate backend behavior and constraints for CloudSeer.

## 1) Backend Ownership

Backend responsibilities:

- Poll AWS telemetry.
- Convert usage to cost increments.
- Persist time-series state.
- Serve API payloads consumed by frontend.
- Invoke ML logic for forecast and anomalies.
- Trigger remediation actions.

## 2) Main Runtime Entry

Primary file: `backend/api/main.py`

Observed implementation details:

- Loads `.env` from backend directory via explicit path resolution.
- Adds project root to `sys.path` so `ml` package imports resolve.
- Enables CORS for all origins/methods/headers.
- Registers routers:
  - `metrics`
  - `forecast`
  - `anomalies`
  - `remediate`
- Creates singleton `TimeSeriesStore()`.
- Maintains global CloudWatch client and hardcoded instance ID.

Hardcoded runtime constant in current code:

- `INSTANCE_ID = "i-0da3659219976da09"`

## 3) Polling Loop Behavior

Function: `poll_aws()` in `backend/api/main.py`

Flow:

1. Initialize CloudWatch client with region from `AWS_DEFAULT_REGION` (fallback `ap-south-1`).
2. Request `CPUUtilization` with:
   - Namespace: `AWS/EC2`
   - Dimension: `InstanceId=<hardcoded id>`
   - StartTime: `now - 15 minutes`
   - EndTime: `now`
   - Period: `300`
   - Statistics: `Average`
3. Select latest datapoint when available.
4. Use safe fallback CPU when datapoints are absent.
5. Estimate cost via `estimate_ec2_cost(period_seconds=60)`.
6. Insert metric row into SQLite.
7. Sleep 60 seconds and repeat.

## 4) Route Contract (Current)

Base URL: `http://localhost:8000`

### GET `/`

Returns:

- `status`
- `message`
- list of primary `/api/*` endpoints

### GET `/api/metrics`

Implementation file: `backend/api/routes/metrics.py`

- Reads all rows from store.
- Groups by `(resource_id, resource_type)`.
- Normalizes missing fields:
  - `resource_id -> "unknown"`
  - `resource_type -> "ec2"`

Response shape:

```json
{
  "resources": [
    {
      "id": "string",
      "type": "string",
      "metrics": [
        {
          "timestamp": "string",
          "cpu": 0.0,
          "cost_usd": 0.0,
          "invocations": 0.0
        }
      ]
    }
  ]
}
```

### GET `/api/forecast`

Implementation file: `backend/api/routes/forecast.py`

- Optional query param: `resource_id`.
- Filters rows by `resource_id` when provided.
- Passes list of `{timestamp, cost_usd}` to `train_and_forecast(..., horizon_minutes=60)`.
- Returns empty forecast payload when no historical data.

### GET `/api/anomalies`

Implementation file: `backend/api/routes/anomalies.py`

- Converts stored rows into ML metric dicts.
- Calls `detect_anomalies(metrics)`.
- Filters out non-anomaly records.
- Creates response fields:
  - `resource_id`
  - `type`
  - `confidence`
  - `cost_impact_usd`
  - `recommended_action`
  - `auto_execute` (always `false` currently)
  - `claude_summary`

Summary generation behavior:

- Attempts Anthropic call with model `claude-haiku-4-5-20251001`.
- Uses in-memory TTL cache (120 seconds) keyed by resource + anomaly type.
- Falls back to deterministic local string on any exception.

### GET `/api/remediations`

Returns a list of historic remediations executed by the system:
```json
{
  "remediations": [
    {
      "id": 1,
      "timestamp": "2026-03-28T00:32:15Z",
      "resource_id": "i-0da3659219976da09",
      "action_taken": "stop_instance",
      "status": "success",
      "before_cost": 0.0116,
      "after_cost": 0.0,
      "details": "{...}"
    }
  ]
}
```

### POST `/api/remediate`

Implementation file: `backend/api/routes/remediate.py`

- Safely parses and validates request body (`resource_id`, `recommended_action`).
- Associates `before_cost` (from the most recent telemetry) and derives `after_cost` based on action impact.
- Persists remediation execution to SQLite (`remediations` table).

## 5) Persistence Layer

File: `backend/db/timeseries_store.py`

SQLite DB path default: `cloudseer.db`.

Tables: 

1. `metrics`

Columns:

- `id` INTEGER PRIMARY KEY AUTOINCREMENT
- `timestamp` TEXT
- `resource_id` TEXT
- `resource_type` TEXT
- `cpu` REAL
- `cost_usd` REAL
- `invocations` REAL

2. `remediations`

Columns: 
- `id` INTEGER PRIMARY KEY AUTOINCREMENT
- `timestamp` TEXT
- `resource_id` TEXT 
- `action_taken` TEXT
- `status` TEXT
- `before_cost` REAL
- `after_cost` REAL
- `details` TEXT

Utility behavior:

- `ensure_columns()` adds `resource_id`, `resource_type`, `invocations` when missing.
- `insert(...)` persists one metric point.
- `get_all(limit=None)` returns rows ordered ascending by timestamp.

## 6) Cost and Remediation Modules

### Cost

File: `backend/aws/cost_estimator.py`

- `EC2_COST_PER_HOUR = 0.0116`
- `estimate_ec2_cost(period_seconds=300)`

Current production call path uses `period_seconds=60` from poller.

### Remediation

File: `backend/aws/remediation.py`

- Builds EC2 client with region fallback `ap-south-1`.
- Executes `ec2.stop_instances(InstanceIds=[instance_id])`.
- Returns dict: `{"status": "stopped", "instance_id": instance_id}`.

## 7) Environment Variables

Expected in `backend/.env`:

```env
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_DEFAULT_REGION=ap-south-1
ANTHROPIC_API_KEY=...
```

Notes:

- Anthropic key is optional for continuity; fallback summary still works.
- AWS credentials are required for live CloudWatch and remediation operations.

## 8) Known Backend Gaps

1. EC2-first single-instance runtime path (hardcoded ID mapping to fallback when unavailable).
2. No auth, RBAC, or tenant scoping.
3. CloudWatch module `backend/aws/cloudwatch_client.py` remains TODO and is not fully utilized in main runtime path.

## 9) Priority Improvements

1. Move hardcoded instance ID to env/config natively. 
2. Add observability fields (poll latency, API inference latency, error counters).
3. Add resource onboarding model for multi-resource ingestion.
