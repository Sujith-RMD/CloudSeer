from fastapi import APIRouter
from ...aws.remediation import stop_instance

router = APIRouter()

INSTANCE_ID = "i-0da3659219976da09"

@router.post("/remediate")
def remediate():
    result = stop_instance(INSTANCE_ID)
    return {
        "message": "Remediation executed",
        "details": result
    }