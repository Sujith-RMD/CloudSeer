from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os
import sys

# Add project root to sys.path so 'ml' module can be found
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from backend.api.routes import anomalies, forecast, metrics, remediate
import asyncio
import boto3
from datetime import datetime, timedelta

from backend.db.timeseries_store import TimeSeriesStore
from backend.aws.cost_estimator import estimate_ec2_cost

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
_budget_threshold = {"amount": 50.0, "alert_pct": 80}

@app.post("/api/budget")
async def set_budget(data: dict):
    _budget_threshold["amount"] = data.get("amount", 50.0)
    _budget_threshold["alert_pct"] = data.get("alert_pct", 80)
    return {"success": True}

@app.get("/api/budget")
async def get_budget():
    return _budget_threshold

from pydantic import BaseModel

class AWSConfig(BaseModel):
    access_key: str
    secret_key: str
    region: str = "ap-south-1"
    instance_id: str

# Global boto3 client holder
_aws_state = {
    "instance_id": None,
    "cloudwatch": None,
    "ec2": None
}

def reinitialize_aws_clients(access_key, secret_key, region, instance_id):
    import boto3
    _aws_state["instance_id"] = instance_id
    _aws_state["cloudwatch"] = boto3.client(
        'cloudwatch',
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        region_name=region
    )
    _aws_state["ec2"] = boto3.client(
        'ec2',
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        region_name=region
    )

@app.post("/api/configure")
async def configure_aws(config: AWSConfig):
    try:
        # Test the credentials BEFORE saving
        import boto3
        test_client = boto3.client(
            'ec2',
            aws_access_key_id=config.access_key,
            aws_secret_access_key=config.secret_key,
            region_name=config.region
        )
        # This will throw if credentials are wrong
        test_client.describe_instances(InstanceIds=[config.instance_id])
        
        # Credentials valid — save them
        store.save_aws_config(
            config.access_key, config.secret_key,
            config.region, config.instance_id
        )
        
        # Reinitialize boto3 clients globally
        reinitialize_aws_clients(
            config.access_key, config.secret_key,
            config.region, config.instance_id
        )
        
        return {"success": True, "message": "Connected to your AWS account"}
    
    except Exception as e:
        return {"success": False, "message": f"Invalid credentials: {str(e)}"}

@app.get("/api/configure")
async def get_config():
    config = store.get_aws_config()
    if not config:
        return {"configured": False}
    return {
        "configured": True,
        "region": config["region"],
        "instance_id": config["instance_id"],
        # NEVER return keys to frontend
    }

# On startup — load saved config if exists
@app.on_event("startup")
async def startup():
    config = store.get_aws_config()
    if config:
        reinitialize_aws_clients(
            config["access_key"], config["secret_key"],
            config["region"], config["instance_id"]
        )
    else:
        # Fall back to .env defaults
        reinitialize_aws_clients(
            os.getenv("AWS_ACCESS_KEY_ID"),
            os.getenv("AWS_SECRET_ACCESS_KEY"),
            os.getenv("AWS_DEFAULT_REGION", "ap-south-1"),
            os.getenv("INSTANCE_ID", "i-0da3659219976da09")
        )
    asyncio.create_task(poll_aws_forever())

# 🔁 BACKGROUND POLLING
async def poll_aws_forever():
    last_cpu = 15.0  # Safe fallback

    while True:
        try:
            cw = _aws_state["cloudwatch"]
            instance_id = _aws_state["instance_id"]
            
            if cw and instance_id:
                # Query last 15 minutes to guarantee we find the latest actual AWS point
                response = cw.get_metric_statistics(
                    Namespace='AWS/EC2',
                    MetricName='CPUUtilization',
                    Dimensions=[{'Name': 'InstanceId', 'Value': instance_id}],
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
                resource_id=_aws_state["instance_id"],
                resource_type="ec2",
            )

            print(f"✅ Polled AWS & stored metric point: {current_cpu:.2f}%")

        except Exception as e:
            print("❌ Poll error:", e)

        await asyncio.sleep(60)

@app.post("/api/configure/reset")
async def reset_config():
    store.conn.execute("DELETE FROM aws_config")
    store.conn.commit()
    # Reset globals
    global _aws_state
    _aws_state = {
        "instance_id": None,
        "cloudwatch": None,
        "ec2": None
    }
    return {"success": True}
