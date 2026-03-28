EC2_COST_PER_HOUR = 0.0116  # fixed for demo

# AWS Lambda pricing (us-east-1 / ap-south-1 approximate)
LAMBDA_REQUEST_COST_PER_MILLION = 0.20
LAMBDA_GB_SECOND_COST = 0.0000166667


def estimate_ec2_cost(period_seconds=300):
    """Estimate EC2 cost for the provided time period in seconds."""
    hours = period_seconds / 3600
    return EC2_COST_PER_HOUR * hours


def estimate_lambda_cost(invocations, avg_duration_ms, memory_mb=128):
    """Estimate Lambda cost for the given invocation batch.

    Args:
        invocations: Number of invocations in the period.
        avg_duration_ms: Average execution duration in milliseconds.
        memory_mb: Allocated memory in MB (default 128).

    Returns:
        Estimated cost in USD for this batch.
    """
    # Request charges
    request_cost = (invocations / 1_000_000) * LAMBDA_REQUEST_COST_PER_MILLION

    # Compute charges: GB-seconds
    duration_sec = avg_duration_ms / 1000.0
    memory_gb = memory_mb / 1024.0
    gb_seconds = invocations * duration_sec * memory_gb
    compute_cost = gb_seconds * LAMBDA_GB_SECOND_COST

    return request_cost + compute_cost