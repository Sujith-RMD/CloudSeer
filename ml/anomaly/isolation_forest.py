"""Isolation Forest anomaly detection for cost spikes and idle resources."""

from __future__ import annotations

from collections import defaultdict
import numpy as np
from sklearn.ensemble import IsolationForest

# Keep in sync with backend/aws/cost_estimator.py
EC2_COST_PER_HOUR = 0.0116
LAMBDA_COST_PER_GB_SECOND = 0.0000166667
S3_COST_PER_GB = 0.023


def detect_anomalies(metrics: list[dict]) -> list[dict]:
    """Detect anomalies from a rolling window of metrics.

    metrics: [{"resource_id": "i-0abc123", "type": "ec2", "cpu": 2.1,
              "cost_usd": 0.023, "timestamp": "..."}]
    """
    if not metrics:
        return []

    results = []
    grouped = defaultdict(list)
    for item in metrics:
        grouped[item.get("resource_id")].append(item)

    for resource_id, resource_metrics in grouped.items():
        resource_type = resource_metrics[0].get("type", "ec2")

        features = np.array(
            [[m.get("cpu", 0.0), m.get("cost_usd", 0.0)] for m in resource_metrics]
        )

        if len(features) < 10:
            results.append(_normal_result(resource_id))
            continue

        clf = IsolationForest(contamination=0.1, random_state=42)
        clf.fit(features)
        scores = clf.decision_function(features)
        predictions = clf.predict(features)

        latest = resource_metrics[-1]
        latest_pred = predictions[-1]
        latest_score = scores[-1]
        confidence = float(np.clip(1 - (latest_score + 0.5), 0, 1))

        recent_window = resource_metrics[-10:]
        avg_cpu = float(np.mean([m.get("cpu", 0.0) for m in recent_window]))
        rule_idle = resource_type == "ec2" and avg_cpu < 20.0
        is_anomaly = bool(latest_pred == -1 or rule_idle)

        if rule_idle:
            anomaly_type = "idle_instance"
            confidence = max(0.94, min(0.95, confidence + 0.3))
            recommended_action = "stop_instance"
            cost_impact = latest.get("cost_usd", 0.0)
            is_anomaly = True
        else:
            anomaly_type, recommended_action, cost_impact = _classify(
                latest, resource_type, is_anomaly, resource_metrics
            )

        cost_per_hour = cost_impact
        cost_impact_usd = round(cost_per_hour * 24 * 30, 2)
        claude_summary = (
            (
                f"{resource_id} appears idle. "
                f"Estimated monthly waste: ${cost_impact_usd}/mo. "
                f"Recommended: {recommended_action}."
            )
            if is_anomaly
            else "Resource is operating within normal parameters."
        )

        results.append(
            {
                "resource_id": resource_id,
                "is_anomaly": is_anomaly,
                "anomaly_type": anomaly_type,
                "confidence": round(confidence, 3),
                "cost_impact_usd": cost_impact_usd,
                "recommended_action": recommended_action,
                "claude_summary": claude_summary,
            }
        )

    return results


def _classify(latest: dict, resource_type: str, is_anomaly: bool, all_metrics: list) -> tuple:
    """Return (anomaly_type, recommended_action, cost_impact_usd)."""
    if not is_anomaly:
        return "normal", None, 0.0

    cpu = latest.get("cpu", 0.0)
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
            f"{resource_id} appears idle. Estimated waste: ${cost_impact:.2f}/hr. "
            f"Projected monthly impact: ${monthly_est}."
        ),
        "runaway_function": (
            f"{resource_id} shows unusually high invocations. "
            f"Recommended action: {recommended_action}."
        ),
        "cost_spike": (
            f"{resource_id} is experiencing a cost spike. Estimated impact: ${cost_impact:.2f}/hr."
        ),
    }
    return type_msgs.get(
        anomaly_type,
        f"Anomaly detected on {resource_id} ({resource_type}). Confidence {round(confidence * 100)}%.",
    )
