# CloudSeer

CloudSeer is a real-time cloud cost intelligence product.

It continuously ingests AWS telemetry, estimates cost, detects anomalies, forecasts near-term spend, and supports one-click remediation through a React operator console.

Date of this context snapshot: March 28, 2026 (Updated with finalized UI/ML fixes).

## What Is Working Today

- Live CloudWatch polling loop in backend startup flow.
- SQLite time-series persistence via `cloudseer.db`.
- Production API routes:
	- `GET /api/metrics`
	- `GET /api/forecast`
	- `GET /api/anomalies`
	- `POST /api/remediate`
- ML-backed anomaly detection and forecasting integrated into API routes.
- Frontend route-complete control plane with dashboard, anomaly, automation, resource detail, and reports pages.

## Quick Start

### 1) Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn api.main:app --reload --port 8000
```

Create `backend/.env`:

```env
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_DEFAULT_REGION=ap-south-1
ANTHROPIC_API_KEY=...
```

Notes:

- `AWS_DEFAULT_REGION` defaults to `ap-south-1` if missing.
- Runtime code currently hardcodes an EC2 instance ID for polling/remediation.

### 2) Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend local URL: `http://localhost:5173`
Backend base URL in frontend client: `http://localhost:8000` (hardcoded today).

### 3) ML Local Environment

```bash
cd ml
pip install -r requirements.txt
```

## Documentation Map

- `PROJECT_MASTER.md`: Full end-to-end product context for handoff and prompts.
- `AI_CONTEXT_BACKEND.md`: API, storage, polling, and remediation behavior.
- `AI_CONTEXT_FRONTEND.md`: routes, data flow, components, UX behavior.
- `AI_CONTEXT_ML.md`: anomaly and forecast pipeline details.
- `AI_CONTEXT_DESIGN.md`: current visual system and UX intent.
- `ml/ML_STEPS.md`: ML status and execution backlog.
- `demo_script.md`: 5-7 minute demo narrative.

## Recommended Claude Handoff Order

1. `PROJECT_MASTER.md`
2. `AI_CONTEXT_BACKEND.md`
3. `AI_CONTEXT_FRONTEND.md`
4. `AI_CONTEXT_ML.md`
5. `AI_CONTEXT_DESIGN.md`
6. `demo_script.md`

This order gives Claude strategic context first, then implementation truth.
