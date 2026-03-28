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
        grouped.setdefault(key, []).append(
            {
                "timestamp": row["timestamp"],
                "cpu": row["cpu"],
                "cost_usd": row["cost_usd"],
                "invocations": row["invocations"],
            }
        )

    resources = [
        {"id": rid, "type": rtype, "metrics": metrics}
        for (rid, rtype), metrics in grouped.items()
    ]
    return {"resources": resources}