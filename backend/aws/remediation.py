import boto3
import os


def _ec2_client():
    region = os.getenv("AWS_DEFAULT_REGION", "ap-south-1")
    return boto3.client("ec2", region_name=region)

def stop_instance(instance_id):
    ec2 = _ec2_client()
    ec2.stop_instances(InstanceIds=[instance_id])
    return {"status": "stopped", "instance_id": instance_id}