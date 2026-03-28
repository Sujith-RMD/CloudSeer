"""Local Outlier Factor (LOF) anomaly detection for cost spikes and idle resources."""

from __future__ import annotations

import collections
from datetime import datetime, timezone
import numpy as np
from sklearn.neighbors import LocalOutlierFactor

# Keep in sync with backend/aws/cost_estimator.py
EC2_COST_PER_HOUR = 0.0116
LAMBDA_COST_PER_GB_SECOND = 0.0000166667
S3_COST_PER_GB = 0.023


def detect_anomalies(metrics: list[dict]) -> list[dict]:
    if not metrics:
        return []

    results = []
    grouped = collections.defaultdict(list)
    for item in metrics:
        grouped[item.get("resource_id")].append(item)

    for resource_id, resource_metrics in grouped.items():
        resource_type = resource_metrics[0].get("type", "ec2")

        if len(resource_metrics) < 5:
            results.append({
                "resource_id": resource_id,
                "is_anomaly": False,
                "anomaly_type": "normal",
                "confidence": 0.0,
                "cost_impact_usd": 0.0,
                "recommended_action": "none",
                "claude_summary": "deterministic fallback string here"
            })
            continue

        recent_window = resource_metrics[-10:] if len(resource_metrics) >= 10 else resource_metrics
        latest = recent_window[-1]

        is_anomaly = False
        anomaly_type = "normal"
        recommended_action = "none"
        cost_impact_usd = 0.0
        confidence = 0.0

        if resource_type == "lambda":
            # Feature extraction for Lambda [invocations, cost_usd]
            features = np.array([[m.get("invocations", 0.0), m.get("cost_usd", 0.0)] for m in resource_metrics])
            
            total_invocations = sum(m.get("invocations", 0.0) for m in recent_window)
            cost_sum = sum(m.get("cost_usd", 0.0) for m in recent_window)
            
            if latest.get("invocations", 0.0) > 1000 or total_invocations > 1000:
                is_anomaly = True
                anomaly_type = "runaway_function"
                recommended_action = "limit_concurrency"
                cost_impact_usd = cost_sum * 24 * 30
                confidence = 0.85
            elif total_invocations == 0:
                is_anomaly = True
                anomaly_type = "idle_instance"
                recommended_action = "limit_concurrency"
                cost_impact_usd = cost_sum * 24 * 30
                confidence = 0.78
        else:
            # Feature extraction for EC2 [cpu, cost_usd]
            features = np.array([[m.get("cpu", 0.0), m.get("cost_usd", 0.0)] for m in resource_metrics])
            
            avg_cpu = sum(m.get("cpu", 0.0) for m in recent_window) / len(recent_window)
            if avg_cpu < 20.0:
                is_anomaly = True
                anomaly_type = "idle_instance"
                recommended_action = "stop_instance"
                confidence = 0.94
                cost_per_minute = latest.get("cost_usd", 0.0) / 60.0
                cost_impact_usd = cost_per_minute * 60 * 24 * 30

        results.append({
            "resource_id": resource_id,
            "is_anomaly": is_anomaly,
            "anomaly_type": anomaly_type,
            "confidence": confidence,
            "cost_impact_usd": round(cost_impact_usd, 2),
            "recommended_action": recommended_action,
            "claude_summary": "deterministic fallback string here"
        })

    return results


def _classify_lambda(
    latest: dict, recent_window: list[dict], lof_label: int, confidence: float
) -> tuple[bool, str, str, float]:
    """Classify Lambda-specific anomalies.

    Returns (is_anomaly, anomaly_type, recommended_action, cost_impact).
    """
    invocations = latest.get("invocations", 0.0)
    errors = latest.get("errors", 0.0)
    cost = latest.get("cost_usd", 0.0)
    duration_ms = latest.get("duration_ms", 0.0)

    # Exclude the very last (latest) point to get the pre-anomaly averages
    historical_window = recent_window[:-1] if len(recent_window) > 1 else recent_window
    avg_invocations = np.mean([m.get("invocations", 0.0) for m in historical_window])
    avg_cost = np.mean([m.get("cost_usd", 0.0) for m in historical_window])

    # Rule 1: Runaway function 
    if avg_invocations > 0 and invocations > avg_invocations * 5:
        return True, "runaway_function", "limit_concurrency", cost * 2

    # Rule 2: High error rate — errors > 20% of invocations
    if invocations > 0 and (errors / invocations) > 0.20:
        return True, "high_error_rate", "alert_only", cost

    # Rule 3: Cost spike — cost > 3x average
    if avg_cost > 0 and cost > avg_cost * 3:
        return True, "cost_spike", "alert_only", cost

    # Rule 4: LOF detected anomaly
    if lof_label == -1:
        return True, "cost_spike", "alert_only", cost

    return False, "normal", None, 0.0


def _classify(latest: dict, resource_type: str, is_anomaly: bool, all_metrics: list) -> tuple:
    """Return (anomaly_type, recommended_action, cost_impact_usd)."""
    if not is_anomaly:
        return "normal", None, 0.0

    cost = latest.get("cost_usd", 0.0)
    invocations = latest.get("invocations", 0.0)

    avg_invocations = np.mean([m.get("invocations", 0.0) for m in all_metrics])
    avg_cost = np.mean([m.get("cost_usd", 0.0) for m in all_metrics])
    avg_cpu = np.mean([m.get("cpu", 0.0) for m in all_metrics])

    if resource_type == "ec2" and avg_cpu < 20.0:
        return "idle_instance", "stop_instance", cost

    if resource_type == "lambda" and avg_invocations > 0 and invocations > avg_invocations * 10:
        return "runaway_function", "limit_concurrency", cost * 2

    if cost > avg_cost * 3:
        return "cost_spike", "alert_only", cost

    return "cost_spike", "alert_only", cost


def _normal_result(resource_id: str) -> dict:
    return {
        "resource_id": resource_id,
        "is_anomaly": False,
        "anomaly_type": "normal",
        "confidence": 0.0,
        "cost_impact_usd": 0.0,
        "recommended_action": None,
        "claude_summary": "Resource is operating within normal parameters.",
    }


def _generate_summary(
    resource_id: str,
    resource_type: str,
    anomaly_type: str,
    confidence: float,
    cost_impact: float,
    recommended_action: str | None,
    latest: dict,
) -> str:
    """Generate deterministic plain-English anomaly summary without external API calls."""
    monthly_est = round(cost_impact * 24 * 30, 2)
    type_msgs = {
        "idle_instance": (
            f"{resource_id} appears idle. Estimated waste: ${cost_impact:.4f}/hr. "
            f"Projected monthly impact: ${monthly_est}."
        ),
        "runaway_function": (
            f"{resource_id} shows unusually high invocations "
            f"({latest.get('invocations', 0):.0f} in last period). "
            f"Recommended action: {recommended_action}. Monthly impact: ${monthly_est}."
        ),
        "high_error_rate": (
            f"{resource_id} has a high error rate "
            f"({latest.get('errors', 0):.0f} errors out of {latest.get('invocations', 0):.0f} invocations). "
            f"Investigate function failures immediately."
        ),
        "cost_spike": (
            f"{resource_id} is experiencing a cost spike. "
            f"Estimated impact: ${cost_impact:.4f}/hr (${monthly_est}/mo)."
        ),
    }
    return type_msgs.get(
        anomaly_type,
        f"Anomaly detected on {resource_id} ({resource_type}). Confidence {round(confidence * 100)}%.",
    )
