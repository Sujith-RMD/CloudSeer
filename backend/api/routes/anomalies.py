"""Anomalies API route."""

from __future__ import annotations

from fastapi import APIRouter

from ml.anomaly.isolation_forest import detect_anomalies

from ...db.timeseries_store import TimeSeriesStore

router = APIRouter()
store = TimeSeriesStore()


@router.get("/anomalies")
def get_anomalies():
    """Return detected anomalies."""
    rows = store.get_all()
    metrics = []

    for row in rows:
        metrics.append(
            {
                "resource_id": row["resource_id"] or "unknown",
                "type": row["resource_type"] or "ec2",
                "cpu": float(row["cpu"] or 0.0),
                "cost_usd": float(row["cost_usd"] or 0.0),
                "invocations": float(row["invocations"] or 0.0),
                "timestamp": row["timestamp"],
            }
        )

    raw = detect_anomalies(metrics)
    anomalies = []
    for item in raw:
        if not item.get("is_anomaly"):
            continue
        anomalies.append(
            {
                "resource_id": item["resource_id"],
                "type": item["anomaly_type"],
                "confidence": item["confidence"],
                "cost_impact_usd": item["cost_impact_usd"],
                "recommended_action": item["recommended_action"],
                "auto_execute": False,
                "claude_summary": item["claude_summary"],
            }
        )

    return {"anomalies": anomalies}
