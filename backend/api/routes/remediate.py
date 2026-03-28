from fastapi import APIRouter
from pydantic import BaseModel
from datetime import datetime
import json

from backend.aws.remediation import stop_instance, throttle_lambda
from backend.db.timeseries_store import TimeSeriesStore

router = APIRouter()
store = TimeSeriesStore()

ZERO_COST_ACTIONS = {"stop_instance", "terminate_instance", "scale_to_zero", "limit_concurrency"}

class RemediateRequest(BaseModel):
    resource_id: str
    recommended_action: str


def _latest_hourly_cost(resource_id: str) -> float:
    rows = store.get_all()
    for row in reversed(rows):
        if row["resource_id"] == resource_id:
            return float(row["cost_usd"] or 0.0)
    return 0.0

@router.post("/remediate")
async def remediate(req: RemediateRequest):
    before_cost = _latest_hourly_cost(req.resource_id)
    status = "success"

    try:
        if req.recommended_action == "limit_concurrency":
            # Lambda-specific remediation: throttle by setting concurrency to 0
            result = throttle_lambda(req.resource_id)
        else:
            # Default EC2 remediation: stop instance
            result = stop_instance(req.resource_id)
    except Exception as exc:
        status = "failed"
        result = {
            "status": "error",
            "resource_id": req.resource_id,
            "error": str(exc),
        }

    after_cost = 0.0 if req.recommended_action in ZERO_COST_ACTIONS and status == "success" else before_cost
    response = {
        "success": status == "success",
        "before_cost": round(before_cost, 4),
        "after_cost": round(after_cost, 4),
        "action_taken": req.recommended_action,
        "resource_id": req.resource_id,
        "status": status,
        "details": result,
    }

    store.insert_remediation(
        timestamp=datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ"),
        resource_id=req.resource_id,
        action_taken=req.recommended_action,
        status=status,
        before_cost=response["before_cost"],
        after_cost=response["after_cost"],
        details=json.dumps(result),
    )

    return response


@router.get("/remediations")
async def list_remediations(limit: int = 20):
    rows = store.get_remediations(limit=limit)
    remediations = []
    for row in rows:
        remediations.append(
            {
                "id": row["id"],
                "timestamp": row["timestamp"],
                "resource_id": row["resource_id"],
                "action_taken": row["action_taken"],
                "status": row["status"],
                "before_cost": row["before_cost"],
                "after_cost": row["after_cost"],
                "details": row["details"],
            }
        )

    return {"remediations": remediations}