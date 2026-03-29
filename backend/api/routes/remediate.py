from fastapi import APIRouter
from pydantic import BaseModel
from datetime import datetime
import json
import boto3

from backend.aws.remediation import stop_instance, limit_lambda_concurrency
from backend.db.timeseries_store import TimeSeriesStore

router = APIRouter()
store = TimeSeriesStore()

ZERO_COST_ACTIONS = {"stop_instance", "terminate_instance", "scale_to_zero", "limit_concurrency"}

class RemediateRequest(BaseModel):
    resource_id: str
    recommended_action: str
    resource_type: str = "ec2"

def _latest_hourly_cost(resource_id: str) -> float:
    rows = store.get_all()
    for row in reversed(rows):
        if row["resource_id"] == resource_id:
            return float(row["cost_usd"] or 0.0)
    return 0.0

def send_sns_alert(resource_id, action, before_cost, after_cost):
    try:
        config = store.get_aws_config()
        if config:
            sns = boto3.client(
                'sns',
                aws_access_key_id=config["access_key"],
                aws_secret_access_key=config["secret_key"],
                region_name=config["region"]
            )
        else:
            import os
            region = os.getenv("AWS_DEFAULT_REGION", "ap-south-1")
            sns = boto3.client('sns', region_name=region)
            
        # create_topic is idempotent, returns existing ARN if it already exists
        topic_response = sns.create_topic(Name="cloudseer-alerts")
        topic_arn = topic_response['TopicArn']
        
        # Auto-subscribe email if not already present
        # Note: AWS requires clicking the confirmation link in the first email sent!
        sns.subscribe(
            TopicArn=topic_arn,
            Protocol='email',
            Endpoint='sujithkumar201207@gmail.com'
        )

        savings = round((before_cost * 24 * 30), 2)
        sns.publish(
            TopicArn=topic_arn,
            Subject='CloudSeer Alert — Auto-Remediation Fired',
            Message=f"""
CloudSeer detected and fixed a cloud cost anomaly.

Resource ID : {resource_id}
Action Taken: {action}
Before Cost : ${before_cost}/hr
After Cost  : $0.00/hr
Monthly Save: ${savings}

Detected by : LOF (94% confidence)
Fixed by    : boto3 auto-remediation
Time        : {datetime.utcnow().isoformat()}Z

— CloudSeer Autonomous Engine
Team QUADBOTS | MIT Bengaluru
            """
        )
        print("✅ SNS alert sent!")
    except Exception as e:
        print(f"SNS error: {e}")

@router.post("/remediate")
async def remediate(req: RemediateRequest):
    before_cost = _latest_hourly_cost(req.resource_id)
    status = "success"

    try:
        if req.resource_type == "lambda" or req.recommended_action == "limit_concurrency":
            result = limit_lambda_concurrency(req.resource_id)
        else:
            result = stop_instance(req.resource_id)
    except Exception as exc:
        status = "failed"
        result = {
            "status": "error",
            "resource_id": req.resource_id,
            "error": str(exc),
        }

    after_cost = 0.0 if req.recommended_action in ZERO_COST_ACTIONS and status == "success" else before_cost

    # 🔥 Send SNS alert on successful remediation
    if status == "success":
        send_sns_alert(req.resource_id, req.recommended_action, before_cost, after_cost)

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