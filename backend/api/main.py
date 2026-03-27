from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes import metrics
from api.routes import remediate
import asyncio
import boto3
from datetime import datetime, timedelta

from db.timeseries_store import TimeSeriesStore
from aws.cost_estimator import estimate_ec2_cost

app = FastAPI()
app.include_router(remediate.router, prefix="/api")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(metrics.router, prefix="/api")

# 🔥 GLOBALS
store = TimeSeriesStore()
cw = boto3.client('cloudwatch')
INSTANCE_ID = "i-0da3659219976da09"

# 🔁 BACKGROUND POLLING
async def poll_aws():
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

                store.insert(str(dp['Timestamp']), cpu, cost)

            print("✅ Polled & stored")

        except Exception as e:
            print("❌ Poll error:", e)

        await asyncio.sleep(60)

# 🚀 START BACKGROUND TASK
@app.on_event("startup")
async def startup_event():
    asyncio.create_task(poll_aws())