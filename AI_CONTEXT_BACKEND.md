# AI Context — Person 2: AWS + Backend Engineer
### CloudSeer Hackathon | Your folder: `backend/`

---

## Your Role
You own the entire backend. This means:
- Connecting to real AWS and pulling live metrics via CloudWatch
- Computing real-time cost estimates from those metrics (no Cost Explorer)
- Running the SQLite time-series store
- Serving the FastAPI endpoints the frontend hits
- Calling the ML modules Person 1 builds
- Executing real remediation actions on AWS

You do NOT touch `ml/` (only import from it), `frontend/`, or `design/`.

---

## ⚠️ Critical: Cost Explorer Is Banned

**Never call `boto3.client('ce')` (Cost Explorer) anywhere.** It has a 24-hour data lag.
For a live demo, that means stale data from yesterday. Judges will notice.

**Instead:** We estimate cost in real time from CloudWatch metrics using AWS public pricing.
This is what `backend/aws/cost_estimator.py` does. Every `cost_usd` field in the API
comes from this estimator, not from billing.

---

## Setup (Do This Before Anything Else)

### 1. AWS Account Setup
- Sign in to AWS Free Tier at https://aws.amazon.com/free
- Go to **IAM → Users → Create User**
- Attach policies: `ReadOnlyAccess` + `AmazonEC2FullAccess` + `AWSLambda_FullAccess`
- Generate Access Key → save to `backend/.env`

```
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
AWS_DEFAULT_REGION=us-east-1
ANTHROPIC_API_KEY=...
```

### 2. Spin Up Free Tier Resources (These generate the live data)
Do this in order — verify each one before moving on:
1. **EC2:** Launch `t2.micro` (Amazon Linux 2, no key pair needed for demo). Let it idle — perfect for triggering anomaly detection.
2. **Lambda:** Create a hello-world function, EventBridge trigger every 5 mins.
3. **S3:** Create one bucket, upload a few dummy files.
4. **Verify boto3:** `import boto3; print(boto3.client('ec2').describe_instances())` — do NOT proceed until this prints real data.

### 3. Install Dependencies
```bash
cd backend/
pip install fastapi uvicorn boto3 python-dotenv sqlalchemy
```

`backend/requirements.txt`:
```
fastapi==0.104.1
uvicorn==0.24.0
boto3==1.34.0
python-dotenv==1.0.0
sqlalchemy==2.0.23
```

---

## File-by-File Breakdown

### `backend/aws/cloudwatch_client.py`
Pulls raw metrics from AWS CloudWatch every 60 seconds.
**Does NOT compute cost** — that's `cost_estimator.py`'s job.

```python
import boto3
from datetime import datetime, timedelta

class CloudWatchClient:
    def __init__(self):
        self.client = boto3.client('cloudwatch')
        # NOTE: No self.ce_client — Cost Explorer is never used.

    def get_ec2_cpu(self, instance_id: str, hours: int = 24) -> list[dict]:
        """Returns CPU utilization datapoints for an EC2 instance."""
        response = self.client.get_metric_statistics(
            Namespace='AWS/EC2',
            MetricName='CPUUtilization',
            Dimensions=[{'Name': 'InstanceId', 'Value': instance_id}],
            StartTime=datetime.utcnow() - timedelta(hours=hours),
            EndTime=datetime.utcnow(),
            Period=60,          # 1-minute granularity
            Statistics=['Average']
        )
        return sorted(response['Datapoints'], key=lambda x: x['Timestamp'])

    def get_lambda_invocations(self, function_name: str, hours: int = 2) -> list[dict]:
        """Returns invocation count and duration for a Lambda function."""
        invocations = self.client.get_metric_statistics(
            Namespace='AWS/Lambda',
            MetricName='Invocations',
            Dimensions=[{'Name': 'FunctionName', 'Value': function_name}],
            StartTime=datetime.utcnow() - timedelta(hours=hours),
            EndTime=datetime.utcnow(),
            Period=60,
            Statistics=['Sum']
        )
        duration = self.client.get_metric_statistics(
            Namespace='AWS/Lambda',
            MetricName='Duration',
            Dimensions=[{'Name': 'FunctionName', 'Value': function_name}],
            StartTime=datetime.utcnow() - timedelta(hours=hours),
            EndTime=datetime.utcnow(),
            Period=60,
            Statistics=['Average']
        )
        return {
            "invocations": invocations['Datapoints'],
            "duration": duration['Datapoints']
        }

    def get_s3_bytes(self, bucket_name: str) -> list[dict]:
        """Returns bucket size in bytes."""
        response = self.client.get_metric_statistics(
            Namespace='AWS/S3',
            MetricName='BucketSizeBytes',
            Dimensions=[
                {'Name': 'BucketName', 'Value': bucket_name},
                {'Name': 'StorageType', 'Value': 'StandardStorage'}
            ],
            StartTime=datetime.utcnow() - timedelta(days=2),
            EndTime=datetime.utcnow(),
            Period=86400,
            Statistics=['Average']
        )
        return response['Datapoints']
```

---

### `backend/aws/cost_estimator.py` ← New File, Replaces cost_explorer.py
Converts raw CloudWatch metrics → estimated cost_usd in real time.

```python
# AWS pricing constants — keep in sync with ml/anomaly/isolation_forest.py
EC2_COST_PER_HOUR    = 0.0116          # t2.micro us-east-1
LAMBDA_COST_PER_GB_S = 0.0000166667   # per GB-second
S3_COST_PER_GB       = 0.023          # per GB stored per month

def estimate_ec2_cost(cpu_percent: float, period_seconds: int = 3600) -> float:
    """
    Estimates EC2 cost for a given period based on CPU utilization.
    Even an idle instance incurs the full hourly rate — CPU doesn't change EC2 billing.
    This makes idle instances more visually impactful in the demo.
    """
    hours = period_seconds / 3600
    return EC2_COST_PER_HOUR * hours  # EC2 charges by uptime, not CPU

def estimate_lambda_cost(invocations: int, avg_duration_ms: float, memory_mb: int = 128) -> float:
    """Estimates Lambda cost for a batch of invocations."""
    gb_seconds = (memory_mb / 1024) * (avg_duration_ms / 1000) * invocations
    return gb_seconds * LAMBDA_COST_PER_GB_S

def estimate_s3_cost(bytes_stored: float) -> float:
    """Estimates S3 storage cost per month."""
    return (bytes_stored / 1e9) * S3_COST_PER_GB

def enrich_with_cost(resource_type: str, raw_datapoints: list[dict], **kwargs) -> list[dict]:
    """
    Adds cost_usd to each datapoint based on resource type.
    This is what gets stored in SQLite and returned by the API.
    """
    enriched = []
    for point in raw_datapoints:
        p = dict(point)
        if resource_type == "ec2":
            p["cost_usd"] = estimate_ec2_cost(p.get("Average", 0), period_seconds=60)
        elif resource_type == "lambda":
            p["cost_usd"] = estimate_lambda_cost(
                p.get("Sum", 0),
                kwargs.get("avg_duration_ms", 100)
            )
        elif resource_type == "s3":
            p["cost_usd"] = estimate_s3_cost(p.get("Average", 0))
        enriched.append(p)
    return enriched
```

---

### `backend/aws/remediation.py`
Executes AWS actions when anomalies are confirmed.

```python
import boto3

class RemediationEngine:
    def __init__(self):
        self.ec2 = boto3.client('ec2')
        self.lambda_client = boto3.client('lambda')
        self.s3 = boto3.client('s3')

    def stop_instance(self, instance_id: str) -> dict:
        response = self.ec2.stop_instances(InstanceIds=[instance_id])
        return {"action": "stop_instance", "resource": instance_id, "success": True}

    def limit_lambda_concurrency(self, function_name: str, limit: int = 5) -> dict:
        self.lambda_client.put_function_concurrency(
            FunctionName=function_name,
            ReservedConcurrentExecutions=limit
        )
        return {"action": "limit_concurrency", "resource": function_name, "limit": limit}

    def tag_s3_bucket(self, bucket: str, tag: str = "unreviewed") -> dict:
        self.s3.put_bucket_tagging(
            Bucket=bucket,
            Tagging={'TagSet': [{'Key': 'review_status', 'Value': tag}]}
        )
        return {"action": "tag_bucket", "resource": bucket}
```

---

### `backend/db/timeseries_store.py`
SQLite store for time-series metrics.

```python
import sqlite3
import json

class TimeSeriesStore:
    def __init__(self, db_path="cloudseer.db"):
        self.conn = sqlite3.connect(db_path, check_same_thread=False)
        self._init_db()

    def _init_db(self):
        self.conn.execute("""
            CREATE TABLE IF NOT EXISTS metrics (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                resource_id TEXT,
                resource_type TEXT,
                timestamp TEXT,
                cpu REAL,
                cost_usd REAL,
                raw_json TEXT
            )
        """)
        self.conn.commit()

    def insert(self, resource_id, resource_type, timestamp, cpu, cost_usd, raw=None):
        self.conn.execute(
            "INSERT INTO metrics VALUES (NULL,?,?,?,?,?,?)",
            (resource_id, resource_type, timestamp, cpu, cost_usd, json.dumps(raw))
        )
        self.conn.commit()

    def get_last_n_hours(self, resource_id, hours=24) -> list[dict]:
        cursor = self.conn.execute(
            "SELECT * FROM metrics WHERE resource_id=? ORDER BY timestamp DESC LIMIT ?",
            (resource_id, hours * 60)
        )
        return [{"resource_id": r[1], "timestamp": r[3], "cpu": r[4], "cost_usd": r[5]} for r in cursor]
```

---

### `backend/api/main.py`
FastAPI app entry point.

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes import metrics, forecast, anomalies, remediate
import asyncio
from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    asyncio.create_task(poll_aws_forever())
    yield

app = FastAPI(title="CloudSeer API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(metrics.router, prefix="/api")
app.include_router(forecast.router, prefix="/api")
app.include_router(anomalies.router, prefix="/api")
app.include_router(remediate.router, prefix="/api")

async def poll_aws_forever():
    from aws.cloudwatch_client import CloudWatchClient
    from aws.cost_estimator import enrich_with_cost
    from db.timeseries_store import TimeSeriesStore
    cw = CloudWatchClient()
    store = TimeSeriesStore()
    while True:
        try:
            # Pull EC2 CPU, enrich with cost, store
            datapoints = cw.get_ec2_cpu("YOUR_INSTANCE_ID", hours=1)
            enriched = enrich_with_cost("ec2", datapoints)
            for p in enriched:
                store.insert("YOUR_INSTANCE_ID", "ec2", str(p["Timestamp"]), p.get("Average", 0), p["cost_usd"])
        except Exception as e:
            print(f"Poll error: {e}")
        await asyncio.sleep(60)

# Run with: uvicorn api.main:app --reload --port 8000
```

---

### `backend/api/routes/anomalies.py`
Calls ML and returns anomalies including the claude_summary field.

```python
from fastapi import APIRouter
from db.timeseries_store import TimeSeriesStore
import sys
sys.path.append('../')
from ml.anomaly.isolation_forest import detect_anomalies

router = APIRouter()
store = TimeSeriesStore()

@router.get("/anomalies")
async def get_anomalies():
    # Get last 2 hours of metrics for all resources
    metrics = store.get_last_n_hours("YOUR_INSTANCE_ID", hours=2)
    results = detect_anomalies(metrics)
    # Filter to anomalies only for the response
    anomalies = [r for r in results if r["is_anomaly"]]
    return {"anomalies": anomalies}
```

---

### `backend/api/routes/forecast.py`

```python
from fastapi import APIRouter
from db.timeseries_store import TimeSeriesStore
import sys
sys.path.append('../')
from ml.forecasting.prophet_model import train_and_forecast

router = APIRouter()
store = TimeSeriesStore()

@router.get("/forecast")
async def get_forecast(resource_id: str = "all"):
    historical = store.get_last_n_hours(resource_id, hours=168)
    result = train_and_forecast(historical)
    result["resource_id"] = resource_id
    return result
```

---

## Mocking Before ML Is Ready

If Person 1 hasn't finished yet, use these mocks temporarily in your routes:

```python
def mock_anomalies():
    return {"anomalies": [{
        "resource_id": "i-0abc123",
        "type": "idle_instance",
        "confidence": 0.91,
        "cost_impact_usd": 2.40,
        "recommended_action": "stop_instance",
        "auto_execute": False,
        "claude_summary": "Your EC2 instance i-0abc123 has been idle for 47 minutes. Estimated waste: $2.40/hr. Stopping it now would save approximately $172/month."
    }]}

def mock_forecast():
    return {
        "spike_warning": True,
        "spike_at": "2024-01-07T18:00:00Z",
        "forecast": [{"timestamp": "...", "predicted_cost": 0.045, "lower": 0.038, "upper": 0.052}]
    }
```

---

## API Endpoints to Build

| Method | Path | Returns |
|--------|------|---------|
| GET | `/api/metrics` | Live metrics + estimated cost per resource |
| GET | `/api/forecast` | Prophet forecast next 6h |
| GET | `/api/anomalies` | Current anomalies with `claude_summary` |
| POST | `/api/remediate` | Execute a fix, return before/after cost |
| GET | `/api/resources` | List of all tracked AWS resources |

Full schema in `PROJECT_MASTER.md`.

---

## Deliverable Checklist

- [ ] AWS account created, EC2 + Lambda + S3 running and verified with boto3
- [ ] `cloudwatch_client.py` — pulls real metrics, NO Cost Explorer calls
- [ ] `cost_estimator.py` — estimates cost per resource type from CloudWatch numbers
- [ ] `timeseries_store.py` — storing enriched metrics to SQLite
- [ ] `remediation.py` — can stop EC2, limit Lambda concurrency
- [ ] All 4 API endpoints returning real or mock data
- [ ] Background polling every 60s working
- [ ] CORS enabled
- [ ] API running at `http://localhost:8000`
- [ ] Told Person 4 (frontend) the API is ready to hit
