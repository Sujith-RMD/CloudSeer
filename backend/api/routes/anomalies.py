"""Anomalies API route."""

from __future__ import annotations

import os
import time

import anthropic

from fastapi import APIRouter

from ...ml.anomaly.lof_detector import detect_anomalies

from ...db.timeseries_store import TimeSeriesStore

router = APIRouter()
store = TimeSeriesStore()
_summary_cache = {}


def get_claude_summary(anomaly: dict) -> str:
    """Generate a short manager-facing anomaly summary with a small TTL cache."""
    cache_key = f"{anomaly['resource_id']}_{anomaly['anomaly_type']}"
    if cache_key in _summary_cache:
        cached_time, cached_text = _summary_cache[cache_key]
        if time.time() - cached_time < 120:
            return cached_text

    try:
        # client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
        # msg = client.messages.create(
        #     model="claude-haiku-4-5-20251001",
        #     max_tokens=80,
        #     messages=[
        #         {
        #             "role": "user",
        #             "content": (
        #                 f"In exactly 2 sentences, explain this cloud cost anomaly "
        #                 f"to an engineering manager. Be specific and urgent. "
        #                 f"Resource: {anomaly['resource_id']}. "
        #                 f"Issue: {anomaly['anomaly_type']}. "
        #                 f"Confidence: {int(anomaly['confidence'] * 100)}%. "
        #                 f"Monthly waste: ${anomaly['cost_impact_usd']}. "
        #                 f"Recommended fix: {anomaly['recommended_action']}."
        #             ),
        #         }
        #     ],
        # )
        # result = msg.content[0].text
        # _summary_cache[cache_key] = (time.time(), result)
        # return result
        raise Exception("Claude API is disabled")
    except Exception:
        fallback = (
            f"{anomaly['resource_id']} is {anomaly['anomaly_type'].replace('_', ' ')} "
            f"with {int(anomaly['confidence'] * 100)}% confidence. "
            f"Estimated monthly waste: ${anomaly['cost_impact_usd']} - "
            f"immediate {anomaly['recommended_action'].replace('_', ' ')} recommended."
        )
        _summary_cache[cache_key] = (time.time(), fallback)
        return fallback


@router.get("/anomalies")
def get_anomalies():
    """Return detected anomalies."""
    rows = store.get_all()
    metrics = []

    for row in rows:
        try:
            duration_ms = float(row["duration_ms"] or 0.0)
        except (KeyError, IndexError):
            duration_ms = 0.0
        try:
            errors = float(row["errors"] or 0.0)
        except (KeyError, IndexError):
            errors = 0.0

        metrics.append(
            {
                "resource_id": row["resource_id"] or "unknown",
                "type": row["resource_type"] or "ec2",
                "cpu": float(row["cpu"] or 0.0),
                "cost_usd": float(row["cost_usd"] or 0.0),
                "invocations": float(row["invocations"] or 0.0),
                "duration_ms": duration_ms,
                "errors": errors,
                "timestamp": row["timestamp"],
            }
        )

    raw = detect_anomalies(metrics)
    anomalies = []
    for item in raw:
        if not item.get("is_anomaly"):
            continue
        anomaly_type = item.get("anomaly_type") or item.get("type") or "unknown"
        anomaly_payload = {
            "resource_id": item["resource_id"],
            "anomaly_type": anomaly_type,
            "confidence": item["confidence"],
            "cost_impact_usd": item["cost_impact_usd"],
            "recommended_action": item["recommended_action"],
        }
        anomalies.append(
            {
                "resource_id": item["resource_id"],
                "type": anomaly_type,
                "confidence": item["confidence"],
                "cost_impact_usd": item["cost_impact_usd"],
                "recommended_action": item["recommended_action"],
                "auto_execute": False,
                "claude_summary": get_claude_summary(anomaly_payload),
                "detected_at": item.get("detected_at", None),
                "metric_timestamp": item.get("metric_timestamp", None),
            }
        )

    return {"anomalies": anomalies}
