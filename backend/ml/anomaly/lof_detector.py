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
    """Detect anomalies from a rolling window of metrics using Local Outlier Factor.

    metrics: [{"resource_id": "i-0abc123", "type": "ec2", "cpu": 2.1,
              "cost_usd": 0.023, "timestamp": "...",
              "invocations": 0.0, "duration_ms": 0.0, "errors": 0.0}]
    """
    if not metrics:
        return []

    results = []
    grouped = collections.defaultdict(list)
    for item in metrics:
        grouped[item.get("resource_id")].append(item)

    for resource_id, resource_metrics in grouped.items():
        resource_type = resource_metrics[0].get("type", "ec2")

        # Build feature matrix based on resource type
        if resource_type == "lambda":
            features = np.array(
                [
                    [
                        m.get("invocations", 0.0),
                        m.get("cost_usd", 0.0),
                        m.get("duration_ms", 0.0),
                    ]
                    for m in resource_metrics
                ]
            )
        else:
            features = np.array(
                [[m.get("cpu", 0.0), m.get("cost_usd", 0.0)] for m in resource_metrics]
            )

        if len(features) < 10:
            results.append(_normal_result(resource_id))
            continue

        n_neighbors = min(10, len(features) - 1)
        lof = LocalOutlierFactor(
            n_neighbors=n_neighbors,
            novelty=False,
            contamination=0.1,
            algorithm="auto",
        )
        
        labels = lof.fit_predict(features)
        
        latest = resource_metrics[-1]
        
        raw_score = abs(lof.negative_outlier_factor_[-1])
        confidence = float(np.clip((raw_score - 1.0) / 2.0, 0.0, 1.0))

        recent_window = resource_metrics[-10:]

        if resource_type == "lambda":
            # Lambda-specific anomaly rules
            is_anomaly, anomaly_type, recommended_action, cost_impact = _classify_lambda(
                latest, recent_window, labels[-1], confidence
            )
            if is_anomaly and confidence < 0.5:
                confidence = max(0.75, confidence + 0.3)
        else:
            # EC2 anomaly rules
            avg_cpu = np.mean([m.get("cpu", 0.0) for m in recent_window])
            rule_idle = resource_type == "ec2" and avg_cpu < 20.0

            if rule_idle:
                anomaly_type = "idle_instance"
                confidence = max(0.94, min(0.95, confidence + 0.3))
                recommended_action = "stop_instance"
                cost_impact = latest.get("cost_usd", 0.0)
                is_anomaly = True
            else:
                lof_label = labels[-1]
                is_anomaly = bool(lof_label == -1)
                anomaly_type, recommended_action, cost_impact = _classify(
                    latest, resource_type, is_anomaly, resource_metrics
                )

        cost_impact_usd = round(cost_impact * 24 * 30, 2)
        
        if is_anomaly:
            claude_summary = _generate_summary(
                resource_id, resource_type, anomaly_type,
                confidence, cost_impact, recommended_action, latest
            )
        else:
            claude_summary = "Resource is operating within normal parameters."

        results.append(
            {
                "resource_id": resource_id,
                "is_anomaly": is_anomaly,
                "anomaly_type": anomaly_type,
                "confidence": round(confidence, 3),
                "cost_impact_usd": cost_impact_usd,
                "recommended_action": recommended_action,
                "claude_summary": claude_summary,
                "detected_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                "metric_timestamp": latest.get("timestamp", None),
            }
        )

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

    avg_invocations = np.mean([m.get("invocations", 0.0) for m in recent_window])
    avg_cost = np.mean([m.get("cost_usd", 0.0) for m in recent_window])

    # Rule 1: Runaway function — invocations spike > 10x average
    if avg_invocations > 0 and invocations > avg_invocations * 10:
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
