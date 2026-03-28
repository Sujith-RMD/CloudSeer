from fastapi import APIRouter
from backend.db.timeseries_store import TimeSeriesStore

router = APIRouter()
store = TimeSeriesStore()

@router.get("/metrics")
def get_metrics():
    data = store.get_all()

    grouped = {}
    for row in data:
        resource_id = row["resource_id"] or "unknown"
        resource_type = row["resource_type"] or "ec2"
        key = (resource_id, resource_type)
        
        cpu_val = row["cpu"] if resource_type == "ec2" else None
        inv_val = row["invocations"] if resource_type == "lambda" else None
        
        metric = {
            "timestamp": row["timestamp"],
            "cpu": cpu_val,
            "cost_usd": row["cost_usd"],
            "invocations": inv_val,
        }
        # Include Lambda-specific fields when available
        try:
            metric["duration_ms"] = row["duration_ms"]
        except (IndexError, KeyError):
            metric["duration_ms"] = None
        try:
            metric["errors"] = row["errors"]
        except (IndexError, KeyError):
            metric["errors"] = None

        grouped.setdefault(key, []).append(metric)

    resources = [
        {"id": rid, "type": rtype, "metrics": metrics}
        for (rid, rtype), metrics in grouped.items()
    ]
    return {"resources": resources}