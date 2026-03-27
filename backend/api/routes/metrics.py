from fastapi import APIRouter
import sys
from db.timeseries_store import TimeSeriesStore

router = APIRouter()
store = TimeSeriesStore()

@router.get("/metrics")
def get_metrics():
    data = store.get_all()

    formatted = []
    for row in data:
        formatted.append({
            "timestamp": row[1],
            "cpu": row[2],
            "cost_usd": row[3]
        })

    return {"data": formatted}