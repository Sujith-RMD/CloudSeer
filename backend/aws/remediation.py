import boto3
import os
from backend.db.timeseries_store import TimeSeriesStore

def _get_client(service_name):
    store = TimeSeriesStore()
    config = store.get_aws_config()
    if config:
        return boto3.client(
            service_name,
            aws_access_key_id=config["access_key"],
            aws_secret_access_key=config["secret_key"],
            region_name=config["region"]
        )
    region = os.getenv("AWS_DEFAULT_REGION", "ap-south-1")
    return boto3.client(service_name, region_name=region)

def _ec2_client():
    return _get_client("ec2")

def _lambda_client():
    return _get_client("lambda")


def stop_instance(instance_id):
    ec2 = _ec2_client()
    ec2.stop_instances(InstanceIds=[instance_id])
    return {"status": "stopped", "instance_id": instance_id}


def limit_lambda_concurrency(function_name):
    """Throttle a Lambda function by setting reserved concurrency to 0.

    This effectively stops all invocations without deleting the function.
    Fully reversible via restore_lambda().
    """
    client = _lambda_client()
    client.put_function_concurrency(
        FunctionName=function_name,
        ReservedConcurrentExecutions=0,
    )
    return {
        "status": "throttled",
        "function_name": function_name,
        "reserved_concurrency": 0,
    }


def restore_lambda(function_name, concurrency=None):
    """Restore Lambda function concurrency.

    If concurrency is None, removes the reserved concurrency limit entirely
    (function uses unreserved account concurrency). Otherwise sets it to the
    specified value.
    """
    client = _lambda_client()
    if concurrency is None:
        client.delete_function_concurrency(FunctionName=function_name)
        return {
            "status": "restored",
            "function_name": function_name,
            "reserved_concurrency": "unreserved",
        }
    else:
        client.put_function_concurrency(
            FunctionName=function_name,
            ReservedConcurrentExecutions=concurrency,
        )
        return {
            "status": "restored",
            "function_name": function_name,
            "reserved_concurrency": concurrency,
        }