from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

from .routes import anomalies, forecast, metrics, remediate
import asyncio
import boto3
from datetime import datetime, timedelta

from ..db.timeseries_store import TimeSeriesStore
from ..aws.cost_estimator import estimate_ec2_cost

load_dotenv("backend/.env")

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

# 🔥 GLOBALS
store = TimeSeriesStore()
cw = None
INSTANCE_ID = "i-0da3659219976da09"

# 🔁 BACKGROUND POLLING
async def poll_aws():
    global cw
    if cw is None:
        region = os.getenv("AWS_DEFAULT_REGION", "ap-south-1")
        cw = boto3.client("cloudwatch", region_name=region)

    while True:
        try:
            response = cw.get_metric_statistics(
                Namespace='AWS/EC2',
                MetricName='CPUUtilization',
                Dimensions=[{'Name': 'InstanceId', 'Value': INSTANCE_ID}],
                StartTime=datetime.utcnow() - timedelta(minutes=5),
                EndTime=datetime.utcnow(),
                Period=300,
                Statistics=['Average']
            )

            for dp in response['Datapoints']:
                cpu = dp['Average']
                cost = estimate_ec2_cost(300)

                store.insert(
                    str(dp['Timestamp']),
                    cpu,
                    cost,
                    resource_id=INSTANCE_ID,
                    resource_type="ec2",
                )

            print("✅ Polled & stored")

        except Exception as e:
            print("❌ Poll error:", e)

        await asyncio.sleep(60)

# 🚀 START BACKGROUND TASK
@app.on_event("startup")
async def startup_event():
    asyncio.create_task(poll_aws())