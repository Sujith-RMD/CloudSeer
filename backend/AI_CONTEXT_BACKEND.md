# Backend Context

Focus: CloudWatch -> cost_estimator -> SQLite -> FastAPI.

Key rules:
- Never use Cost Explorer.
- cost_estimator.py is the source of truth for cost_usd.
- API contract in PROJECT_MASTER.md is binding.
