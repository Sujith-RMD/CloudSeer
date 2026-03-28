import boto3
from datetime import datetime, timedelta

from backend.db.timeseries_store import TimeSeriesStore
from backend.aws.cost_estimator import estimate_ec2_cost

store = TimeSeriesStore()

cw = boto3.client('cloudwatch')

INSTANCE_ID = "i-0da3659219976da09"

response = cw.get_metric_statistics(
    Namespace='AWS/EC2',
    MetricName='CPUUtilization',
    Dimensions=[{'Name': 'InstanceId', 'Value': INSTANCE_ID}],
    StartTime=datetime.utcnow() - timedelta(minutes=10),
    EndTime=datetime.utcnow(),
    Period=300,
    Statistics=['Average']
)

print("✅ STORING DATA...")

for dp in response['Datapoints']:
    cpu = dp['Average']
    cost = estimate_ec2_cost(3600)

    store.insert(
        str(dp['Timestamp']),
        cpu,
        cost,
        resource_id=INSTANCE_ID,
        resource_type="ec2",
    )

print("✅ STORED SUCCESSFULLY")

print("📊 DB DATA:")
print(store.get_all())