"""Estimate real-time cost from CloudWatch metrics."""

from __future__ import annotations

EC2_COST_PER_HOUR = 0.0116
LAMBDA_COST_PER_GB_SECOND = 0.0000166667
S3_COST_PER_GB = 0.023


def estimate_ec2_cost(cpu_percent: float, hours: float = 1.0) -> float:
    return (cpu_percent / 100.0) * EC2_COST_PER_HOUR * hours


def estimate_lambda_cost(invocations: int, avg_duration_ms: float, memory_mb: int = 128) -> float:
    gb_seconds = (memory_mb / 1024.0) * (avg_duration_ms / 1000.0) * invocations
    return gb_seconds * LAMBDA_COST_PER_GB_SECOND


def estimate_s3_cost(bytes_stored: float) -> float:
    return (bytes_stored / 1e9) * S3_COST_PER_GB
