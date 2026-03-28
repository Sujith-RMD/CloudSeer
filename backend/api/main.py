from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os
import sys

# Add project root to sys.path so 'ml' module can be found
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from .routes import anomalies, forecast, metrics, remediate
import asyncio
import boto3
from datetime import datetime, timedelta

from ..db.timeseries_store import TimeSeriesStore
from ..aws.cost_estimator import estimate_ec2_cost, estimate_lambda_cost

# Load .env file from the backend directory regardless of where uvicorn is run
env_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), ".env")
load_dotenv(env_path)

app = FastAPI()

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

@app.get("/")
def read_root():
    return {
        "status": "ok",
        "message": "CloudSeer API is running",
        "endpoints": ["/api/metrics", "/api/forecast", "/api/anomalies", "/api/remediate"]
    }

# 🔥 GLOBALS
store = TimeSeriesStore()
cw = None
INSTANCE_ID = "i-0da3659219976da09"
LAMBDA_FUNCTION_NAMES = [
    name.strip()
    for name in os.getenv("LAMBDA_FUNCTION_NAMES", "cloudseer-monitor").split(",")
    if name.strip()
]

# 🔁 EC2 BACKGROUND POLLING
async def poll_aws():
    global cw
    last_cpu = 15.0  # Safe fallback
    if cw is None:
        region = os.getenv("AWS_DEFAULT_REGION", "ap-south-1")
        cw = boto3.client("cloudwatch", region_name=region)

    while True:
        try:
            # Query last 15 minutes to guarantee we find the latest actual AWS point
            response = cw.get_metric_statistics(
                Namespace='AWS/EC2',
                MetricName='CPUUtilization',
                Dimensions=[{'Name': 'InstanceId', 'Value': INSTANCE_ID}],
                StartTime=datetime.utcnow() - timedelta(minutes=15),
                EndTime=datetime.utcnow(),
                Period=300,
                Statistics=['Average']
            )

            if response['Datapoints']:
                # Sort by timestamp to get the latest AWS datapoint
                latest_dp = sorted(response['Datapoints'], key=lambda x: x['Timestamp'])[-1]
                last_cpu = float(latest_dp['Average'])

            # Add minor jitter to simulate 1-minute real-time granular variations
            import random
            current_cpu = last_cpu + random.uniform(-1.0, 1.0)
            current_cpu = max(0.0, min(100.0, current_cpu))

            # Emit full-hour equivalent cost for clearer demo framing.
            cost = estimate_ec2_cost(3600)
            
            now_utc = datetime.utcnow()
            now_str = now_utc.strftime("%Y-%m-%dT%H:%M:%SZ")

            store.insert(
                now_str,
                current_cpu,
                cost,
                resource_id=INSTANCE_ID,
                resource_type="ec2",
            )

            print(f"✅ Polled AWS & stored metric point: {current_cpu:.2f}%")

        except Exception as e:
            print("❌ Poll error:", e)

        await asyncio.sleep(60)


# 🔁 LAMBDA BACKGROUND POLLING
async def poll_lambda():
    """Poll CloudWatch for Lambda function metrics every 60 seconds."""
    global cw
    if cw is None:
        region = os.getenv("AWS_DEFAULT_REGION", "ap-south-1")
        cw = boto3.client("cloudwatch", region_name=region)

    # Keep last known values per function for fallback
    last_known: dict[str, dict] = {}

    while True:
        for func_name in LAMBDA_FUNCTION_NAMES:
            try:
                now = datetime.utcnow()
                start = now - timedelta(minutes=15)
                dimensions = [{"Name": "FunctionName", "Value": func_name}]

                # Fetch Invocations
                inv_resp = cw.get_metric_statistics(
                    Namespace="AWS/Lambda",
                    MetricName="Invocations",
                    Dimensions=dimensions,
                    StartTime=start,
                    EndTime=now,
                    Period=300,
                    Statistics=["Sum"],
                )
                # Fetch Duration
                dur_resp = cw.get_metric_statistics(
                    Namespace="AWS/Lambda",
                    MetricName="Duration",
                    Dimensions=dimensions,
                    StartTime=start,
                    EndTime=now,
                    Period=300,
                    Statistics=["Average"],
                )
                # Fetch Errors
                err_resp = cw.get_metric_statistics(
                    Namespace="AWS/Lambda",
                    MetricName="Errors",
                    Dimensions=dimensions,
                    StartTime=start,
                    EndTime=now,
                    Period=300,
                    Statistics=["Sum"],
                )

                # Extract latest datapoints
                invocations = 0.0
                if inv_resp["Datapoints"]:
                    latest = sorted(inv_resp["Datapoints"], key=lambda x: x["Timestamp"])[-1]
                    invocations = float(latest["Sum"])

                duration_ms = 0.0
                if dur_resp["Datapoints"]:
                    latest = sorted(dur_resp["Datapoints"], key=lambda x: x["Timestamp"])[-1]
                    duration_ms = float(latest["Average"])

                errors = 0.0
                if err_resp["Datapoints"]:
                    latest = sorted(err_resp["Datapoints"], key=lambda x: x["Timestamp"])[-1]
                    errors = float(latest["Sum"])

                # Add minor jitter for minute-level granularity
                import random
                invocations = max(0.0, invocations + random.uniform(-2.0, 2.0))
                duration_ms = max(0.0, duration_ms + random.uniform(-5.0, 5.0))

                # Estimate cost for the period
                cost = estimate_lambda_cost(
                    invocations=invocations,
                    avg_duration_ms=duration_ms,
                    memory_mb=128,
                )

                last_known[func_name] = {
                    "invocations": invocations,
                    "duration_ms": duration_ms,
                    "errors": errors,
                    "cost": cost,
                }

                now_str = datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ")

                store.insert(
                    now_str,
                    cpu=0.0,  # Lambda doesn't have CPU metric
                    cost=cost,
                    resource_id=func_name,
                    resource_type="lambda",
                    invocations=invocations,
                    duration_ms=duration_ms,
                    errors=errors,
                )

                print(
                    f"⚡ Polled Lambda [{func_name}]: "
                    f"{invocations:.0f} invocations, "
                    f"{duration_ms:.1f}ms avg, "
                    f"{errors:.0f} errors, "
                    f"${cost:.6f}"
                )

            except Exception as e:
                print(f"❌ Lambda poll error [{func_name}]:", e)

        await asyncio.sleep(60)


# 🚀 START BACKGROUND TASKS
@app.on_event("startup")
async def startup_event():
    asyncio.create_task(poll_aws())
    asyncio.create_task(poll_lambda())