"""Auto-remediation actions for idle or wasteful resources."""

from __future__ import annotations


def stop_ec2_instance(instance_id: str) -> bool:
    """Stop an EC2 instance by id."""
    # TODO: implement boto3 stop_instances
    raise NotImplementedError


def limit_lambda_concurrency(function_name: str, limit: int) -> bool:
    """Apply a reserved concurrency limit to a Lambda function."""
    # TODO: implement boto3 put_function_concurrency
    raise NotImplementedError


def cleanup_s3_bucket(bucket_name: str) -> bool:
    """Clean up S3 bucket contents according to policy."""
    # TODO: implement S3 cleanup
    raise NotImplementedError
