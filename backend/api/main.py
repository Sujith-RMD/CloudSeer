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
from backend.aws.cost_estimator import estimate_ec2_cost, estimate_lambda_cost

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

_aws_state = {
    "instance_id": None,
    "cloudwatch": None,
    "ec2": None,
    "lambda_client": None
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
    _aws_state["lambda_client"] = boto3.client(
        'lambda',
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        region_name=region
    )

@app.post("/api/configure")
async def configure_aws(config: AWSConfig):
    try:
        import boto3
        test_client = boto3.client(
            'ec2',
            aws_access_key_id=config.access_key,
            aws_secret_access_key=config.secret_key,
            region_name=config.region
        )
        test_client.describe_instances(InstanceIds=[config.instance_id])
        
        store.save_aws_config(
            config.access_key, config.secret_key,
            config.region, config.instance_id
        )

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
    }

@app.post("/api/configure/reset")
async def reset_config():
    store.conn.execute("DELETE FROM aws_config")
    store.conn.commit()
    global _aws_state
    _aws_state = {
        "instance_id": None,
        "cloudwatch": None,
        "ec2": None
    }
    return {"success": True}

async def poll_ec2_forever():
    last_cpu = 15.0
    while True:
        try:
            cw = _aws_state["cloudwatch"]
            instance_id = _aws_state["instance_id"]

            if cw and instance_id:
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
                    latest_dp = sorted(response['Datapoints'], key=lambda x: x['Timestamp'])[-1]
                    last_cpu = float(latest_dp['Average'])

            import random
            current_cpu = last_cpu + random.uniform(-1.0, 1.0)
            current_cpu = max(0.0, min(100.0, current_cpu))
            cost = estimate_ec2_cost(3600)

            now_utc = datetime.utcnow()
            now_str = now_utc.strftime("%Y-%m-%dT%H:%M:%SZ")

            if _aws_state["instance_id"]:
                store.insert(
                    now_str,
                    current_cpu,
                    cost,
                    resource_id=_aws_state["instance_id"],
                    resource_type="ec2",
                )
        except Exception as e:
            pass

        await asyncio.sleep(60)

async def poll_lambda_forever():
    while True:
        try:
            cw = _aws_state["cloudwatch"]
            lambda_client = _aws_state.get("lambda_client")
            if cw and lambda_client:
                try:
                    # Dynamically fetch real lambda functions from AWS
                    list_response = lambda_client.list_functions()
                    real_functions = [f["FunctionName"] for f in list_response.get("Functions", [])]
                except Exception:
                    real_functions = []

                for func_name in real_functions:
                    now = datetime.utcnow()
                    start = now - timedelta(minutes=15)
                    dimensions = [{"Name": "FunctionName", "Value": func_name}]

                    try:
                        inv_resp = cw.get_metric_statistics(Namespace="AWS/Lambda", MetricName="Invocations", Dimensions=dimensions, StartTime=start, EndTime=now, Period=300, Statistics=["Sum"])
                        dur_resp = cw.get_metric_statistics(Namespace="AWS/Lambda", MetricName="Duration", Dimensions=dimensions, StartTime=start, EndTime=now, Period=300, Statistics=["Average"])
                        err_resp = cw.get_metric_statistics(Namespace="AWS/Lambda", MetricName="Errors", Dimensions=dimensions, StartTime=start, EndTime=now, Period=300, Statistics=["Sum"])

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

                        import random
                        invocations = max(0.0, invocations + random.uniform(-2.0, 2.0))
                        duration_ms = max(0.0, duration_ms + random.uniform(-5.0, 5.0))
                        
                        cost = estimate_lambda_cost(invocations=invocations, avg_duration_ms=duration_ms, memory_mb=128)

                        now_str = datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ")

                        store.insert(
                            now_str,
                            cpu=0.0,
                            cost=cost,
                            resource_id=func_name,
                            resource_type="lambda",
                            invocations=invocations,
                            duration_ms=duration_ms,
                            errors=errors,
                        )
                    except Exception:
                        pass
        except Exception:
            pass

        await asyncio.sleep(60)

@app.on_event("startup")
async def startup():
    config = store.get_aws_config()
    if config:
        reinitialize_aws_clients(
            config["access_key"], config["secret_key"],
            config["region"], config["instance_id"]
        )
    else:
        reinitialize_aws_clients(
            os.getenv("AWS_ACCESS_KEY_ID"),
            os.getenv("AWS_SECRET_ACCESS_KEY"),
            os.getenv("AWS_DEFAULT_REGION", "ap-south-1"),
            os.getenv("INSTANCE_ID", "i-0da3659219976da09")
        )
    asyncio.create_task(poll_ec2_forever())
    asyncio.create_task(poll_lambda_forever())
