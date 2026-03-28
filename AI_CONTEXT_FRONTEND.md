# AI Context - Frontend

Date: March 28, 2026
Scope: Actual frontend architecture, behavior, and current constraints.

## 1) Frontend Mission

CloudSeer frontend is an operator-facing control plane for:

- cost visibility
- anomaly triage
- forecast monitoring
- remediation interaction
- optimization storytelling

## 2) Stack and Runtime

- React 18
- Vite 5
- react-router-dom 7.x
- Recharts
- Framer Motion
- Tailwind CSS
- Lucide icons

Frontend startup:

```bash
cd frontend
npm install
npm run dev
```

Local URL: `http://localhost:5173`

## 3) Route Tree

Defined in `frontend/src/App.jsx`, under `DashboardLayout`:

- `/` -> `Dashboard`
- `/anomalies` -> `AnomalyDetection`
- `/automation` -> `Automation`
- `/resources/:id` -> `ResourceDetail`
- `/reports` -> `Reports`

## 4) API Client Behavior

File: `frontend/src/api/client.js`

Current implementation:

- `BASE_URL` hardcoded: `http://localhost:8000`
- GET helpers:
  - `fetchMetrics()` -> `/api/metrics`
  - `fetchForecast(resourceId?)` -> `/api/forecast`
  - `fetchAnomalies()` -> `/api/anomalies`
- Remediation helper:
  - `remediate(resourceId, recommendedAction)` -> `POST /api/remediate`
  - Sends JSON body with `resource_id` and `recommended_action`

Important backend mismatch today:

- Backend remediation route currently ignores request body and always stops one hardcoded instance.

## 5) Data Refresh Patterns

### Dashboard page

File: `frontend/src/pages/Dashboard.jsx`

- Calls `fetchMetrics`, `fetchForecast`, `fetchAnomalies` in parallel via `Promise.all`.
- Refresh interval: 10 seconds (`setInterval(loadAll, 10000)`).
- Falls back to safe local defaults on fetch failure.

Derived KPI behavior:

- Hourly cost displayed as `latest cost_usd * 60`.
- Anomaly count from live anomaly list length.
- Spike trend label derived from `spike_at` or nearest future forecast timestamp.

### Hook-based polling

Reusable hook in `frontend/src/hooks/usePolling.js`:

- Executes fetcher immediately, then on interval.
- Returns `{ data, error }`.
- Handles unmount cleanup.

Used by:

- `ResourceDetail` page for metrics/anomalies.
- `DetectionFeed` for anomaly stream.

## 6) Key Page Behavior

### Dashboard

- Live metric cards.
- Forecast chart combining actual and predicted series.
- Remediation table region (currently often empty without persisted remediation data).
- Active anomaly feed with triggerable auto-fix action.

### AnomalyDetection

- Uses `DetectionFeed` (live anomalies every 10 seconds).
- Includes static/high-level summary cards and CTA blocks.

### Automation

- Experience-heavy storytelling page with local state toggle (`autoMode`).
- Data surfaces are currently mostly UI-driven narrative components.

### ResourceDetail

- Polls metrics and anomalies every 10 seconds.
- Currently targets a fixed resource ID (`i-0da3659219976da09`) regardless of route param.
- Builds chart/event blocks from live payloads.

### Reports

- Route exists and renders, but remains lower depth versus dashboard/anomaly flows.

## 7) Component Inventory

Layout:

- `DashboardLayout.jsx`
- `Sidebar.jsx`

Common primitives:

- `MetricCard.jsx`
- `StatusDot.jsx`
- `GlassCard.jsx`
- `AIBrainPill.jsx`

Dashboard block components:

- `ForecastChart.jsx`
- `RemediationTable.jsx`
- `AnomalyFeed.jsx`

Anomaly block components:

- `CostDriftChart.jsx`
- `DetectionCard.jsx`
- `DetectionFeed.jsx`

Automation block components:

- `SavingsHero.jsx`
- `EfficiencyGauge.jsx`
- `SpendGapChart.jsx`
- `AutonomousLog.jsx`
- `ClusterGrid.jsx`

Resource block components:

- `CostUtilChart.jsx`
- `AnomalyLog.jsx`
- `RemediationEvents.jsx`
- `IntelligenceInsight.jsx`

## 8) UX and Visual System State

- Dark, glass-like, high-contrast operations aesthetic.
- Motion used for liveness, emphasis, and status awareness.
- Semantic status color language implemented across anomaly/remediation components.
- Styling source split between Tailwind tokens and custom CSS effects.

## 9) Known Frontend Constraints

1. API base URL is hardcoded (no `VITE_API_BASE_URL` usage yet).
2. Remediation request body is sent but not honored by backend.
3. `ResourceDetail` is not yet fully route-param-driven for dynamic IDs.
4. Several sections still combine live data with demo/static values.
5. No auth-aware route guards yet.

## 10) Frontend Priorities

1. Move API base URL to env config.
2. Make `ResourceDetail` use route param with fallback behavior.
3. Add loading/error/skeleton states consistently across all live panels.
4. Connect remediation table to persisted backend remediation history endpoint.
5. Add export/report interactions for reports route.
