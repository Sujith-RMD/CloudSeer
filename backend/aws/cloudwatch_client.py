"""CloudWatch client for pulling live metrics."""

from __future__ import annotations

from typing import Dict, List


def fetch_metrics() -> List[Dict]:
    """Fetch metrics from CloudWatch.

    Returns a list of resource metric dicts.
    """
    # TODO: implement boto3 CloudWatch calls
    raise NotImplementedError
