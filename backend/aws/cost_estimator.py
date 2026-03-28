EC2_COST_PER_HOUR = 0.0116  # fixed for demo


def estimate_ec2_cost(period_seconds=300):
    """Estimate EC2 cost for the provided time period in seconds."""
    hours = period_seconds / 3600
    return EC2_COST_PER_HOUR * hours