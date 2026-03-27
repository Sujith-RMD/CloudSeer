# AI Context — Person 4: Frontend Developer
### CloudSeer Hackathon | Your folder: `frontend/`

---

## ⚠️ STATUS: FRONTEND IS BUILT — 4 PAGES COMPLETE

The React frontend is **fully scaffolded and rendering**. All 4 Stitch-designed pages are implemented with mock data. The remaining work is:
1. Connect to the real FastAPI backend (`http://localhost:8000`)
2. Replace mock data with live API calls
3. Add real-time polling with the `usePolling` hook
4. Handle remediation actions (Auto-Fix button → POST `/api/remediate`)

---

## Your Role
You own everything in `frontend/`.
You do NOT touch `backend/`, `ml/`, or `design/`.
Your app hits the FastAPI backend at `http://localhost:8000`.

---

## Tech Stack (Already Set Up)

| Tool | Version | Purpose |
|------|---------|---------|
| Vite | 5.4.x | Build tool & dev server |
| React | 18.2.x | UI framework |
| Tailwind CSS | 3.4.x | Utility-first styling |
| Recharts | 2.12.x | All charts and visualizations |
| React Router DOM | 6.x | Client-side routing |
| Lucide React | latest | Icon library |
| Framer Motion | latest | Animations and micro-interactions |

**Dev server:** `npm run dev` → `http://localhost:5173/`

> **NOTE:** We did NOT use create-react-app. We use **Vite**. Do not install CRA.

---

## Current Folder Structure (ACTUAL)

```
frontend/
├── index.html              ← Google Fonts (Manrope + Inter), dark theme meta
├── package.json
├── postcss.config.js
├── tailwind.config.js      ← Full CloudSeer design system tokens
├── vite.config.js
└── src/
    ├── App.jsx              ← BrowserRouter + 5 routes inside DashboardLayout
    ├── main.jsx             ← Entry point (React 18 createRoot)
    ├── index.css            ← Dark theme globals, glassmorphism, glow dots
    │
    ├── api/
    │   ├── client.js        ← API base config (http://localhost:8000)
    │   └── mock.js          ← Mock data matching API contract
    │
    ├── hooks/
    │   └── usePolling.js    ← Polling hook (10s interval, swap mock → real)
    │
    ├── components/
    │   ├── layout/
    │   │   ├── Sidebar.jsx           ← Left nav with animated active indicator
    │   │   └── DashboardLayout.jsx   ← Shell: sidebar + top bar + <Outlet/>
    │   │
    │   ├── common/
    │   │   ├── MetricCard.jsx        ← Reusable stat card with glow shadow
    │   │   ├── StatusDot.jsx         ← 8px pulsing glow dot (live/healthy/ai)
    │   │   ├── GlassCard.jsx         ← Glassmorphic container with backdrop blur
    │   │   └── AIBrainPill.jsx       ← "AI BRAIN ACTIVE" floating pill (breathing animation)
    │   │
    │   ├── dashboard/
    │   │   ├── ForecastChart.jsx     ← Area chart: actual cost vs Prophet forecast
    │   │   ├── RemediationTable.jsx  ← Recent auto-remediation actions table
    │   │   └── AnomalyFeed.jsx      ← Active anomalies sidebar with severity badges
    │   │
    │   ├── anomaly/
    │   │   ├── CostDriftChart.jsx    ← 24h bar chart: cost drift from baseline
    │   │   ├── DetectionCard.jsx     ← Anomaly card: severity, confidence bar, Claude summary, Auto-Fix CTA
    │   │   └── DetectionFeed.jsx     ← List of DetectionCard items
    │   │
    │   ├── automation/
    │   │   ├── SavingsHero.jsx       ← Big savings number ($84,291) with tertiary glow
    │   │   ├── EfficiencyGauge.jsx   ← Animated circular donut (96.2/100)
    │   │   ├── AutonomousLog.jsx     ← Vertical timeline of auto actions
    │   │   ├── SpendGapChart.jsx     ← Area chart: unoptimized vs optimized spend
    │   │   └── ClusterGrid.jsx       ← Interactive node grid with CPU/mem bars + hover tooltips
    │   │
    │   └── resource/
    │       ├── CostUtilChart.jsx     ← 72h cost line chart with anomaly dot markers
    │       ├── AnomalyLog.jsx        ← Vertical timeline with colored dot connectors
    │       ├── RemediationEvents.jsx  ← Auto-remediation events table
    │       └── IntelligenceInsight.jsx ← AI insight card with breathing gradient orb + CTA
    │
    └── pages/
        ├── Dashboard.jsx          ← Route: /
        ├── AnomalyDetection.jsx   ← Route: /anomalies
        ├── Automation.jsx         ← Route: /automation
        ├── ResourceDetail.jsx     ← Route: /resources/:id
        └── Reports.jsx            ← Route: /reports (placeholder)
```

---

## Routing (Already Configured in App.jsx)

```jsx
<BrowserRouter>
  <Routes>
    <Route element={<DashboardLayout />}>
      <Route path="/" element={<Dashboard />} />
      <Route path="/anomalies" element={<AnomalyDetection />} />
      <Route path="/automation" element={<Automation />} />
      <Route path="/resources/:id" element={<ResourceDetail />} />
      <Route path="/reports" element={<Reports />} />
    </Route>
  </Routes>
</BrowserRouter>
```

All routes share the `DashboardLayout` shell (sidebar + top bar with AI Brain pill + live indicator).

---

## Design System (Configured in tailwind.config.js)

### Color Tokens
```
Surface Hierarchy (obsidian glass layers):
  surface:                 #0e0e10  ← base void
  surface-container-lowest:#000000
  surface-container-low:   #131315  ← sidebar, card backgrounds
  surface-container:       #19191c
  surface-container-high:  #1f1f22  ← active elements, elevated cards
  surface-container-highest:#262528
  surface-bright:          #2c2c2f
  surface-variant:         #262528

Primary (Blue):            #85adff  ← AI/prediction accent
  primary-dim:             #699cff
  primary-container:       #6e9fff

Secondary (Purple):        #ac8aff  ← AI brain, Claude intelligence
  secondary-dim:           #8455ef
  secondary-container:     #5516be

Tertiary (Mint Green):     #9bffce  ← savings, healthy, success
  tertiary-dim:            #58e7ab
  tertiary-container:      #69f6b8

Error (Red/Coral):         #ff716c  ← anomalies, critical alerts
  error-dim:               #d7383b
  error-container:         #9f0519

Text:
  on-surface:              #f9f5f8  ← primary text
  on-surface-variant:      #adaaad  ← secondary/muted text (NOT pure white)
  outline:                 #767577
  outline-variant:         #48474a  ← ghost borders at 15% opacity
```

### Typography
```
Headlines:  font-headline → Manrope (Google Fonts)
Body/Label: font-body/font-label → Inter (Google Fonts)
```
- Headlines: Manrope, bold/extrabold, tracked tight
- Body: Inter, regular/medium
- Labels: Inter, 10-11px, uppercase, wide tracking
- Data numbers: font-headline bold (currency symbol in outline color, value in on-surface)

### Design Rules (from Stitch Design System)
1. **NO 1px solid borders** for card sectioning → Use background-color shifts instead
2. **Ghost borders only:** `border-outline-variant/[0.15]` if absolutely needed
3. **Glassmorphism** for AI elements: `surface-variant` at 60% opacity + `backdrop-blur(20px)`
4. **Gradient CTAs:** `linear-gradient(135deg, #85adff, #6e9fff)` for primary buttons
5. **Glow dots** (8px + blur) next to live status text
6. **Green for savings**, red for anomalies, blue for AI/prediction, purple for Claude

---

## CSS Utilities Available (in index.css)

```css
.glass          → background: rgba(38,37,40,0.6) + backdrop-blur(20px)
.glass-light    → background: rgba(44,44,47,0.4) + backdrop-blur(12px)
.ghost-border   → border: 1px solid rgba(72,71,74,0.15)
.card-base      → background: #131315, border-radius: 0.75rem
.card-elevated  → background: #1f1f22, border-radius: 0.75rem
.glow-dot       → 8px pulsing circle (add .glow-dot-live / .glow-dot-healthy / .glow-dot-ai)
.btn-primary    → gradient blue CTA with hover glow
.btn-ghost      → transparent with ghost border
```

Tailwind shadow utilities:
```
shadow-glow-primary    → blue ambient glow
shadow-glow-secondary  → purple ambient glow  
shadow-glow-tertiary   → green ambient glow
shadow-glow-error      → red ambient glow
```

---

## API Client (`src/api/client.js`)

```javascript
const BASE_URL = 'http://localhost:8000';

export const api = {
  getMetrics: () => fetch(`${BASE_URL}/api/metrics`).then(r => r.json()),
  getForecast: (resourceId = 'all') =>
    fetch(`${BASE_URL}/api/forecast?resource_id=${resourceId}`).then(r => r.json()),
  getAnomalies: () => fetch(`${BASE_URL}/api/anomalies`).then(r => r.json()),
  remediate: (resourceId, action) => fetch(`${BASE_URL}/api/remediate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ resource_id: resourceId, action })
  }).then(r => r.json())
};
```

---

## Polling Hook (`src/hooks/usePolling.js`)

```javascript
import { useState, useEffect } from 'react';

export function usePolling(fetchFn, intervalMs = 10000) {
  const [data, setData] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const poll = async () => {
      try {
        const result = await fetchFn();
        setData(result);
        setLastUpdated(new Date());
        setLoading(false);
      } catch (e) {
        console.error('Polling error:', e);
      }
    };
    poll();
    const interval = setInterval(poll, intervalMs);
    return () => clearInterval(interval);
  }, []);

  return { data, lastUpdated, loading };
}
```

---

## API Contract (Response Shapes — from PROJECT_MASTER.md)

### GET /api/metrics
```json
{
  "resources": [
    {
      "id": "i-0abc123",
      "type": "ec2",
      "metrics": [
        { "timestamp": "2024-01-01T10:00:00Z", "cpu": 12.4, "cost_usd": 0.023 }
      ]
    }
  ]
}
```

### GET /api/forecast
```json
{
  "resource_id": "i-0abc123",
  "forecast": [
    { "timestamp": "...", "predicted_cost": 0.045, "lower": 0.038, "upper": 0.052 }
  ],
  "spike_warning": true,
  "spike_at": "2024-01-01T18:00:00Z"
}
```

### GET /api/anomalies
```json
{
  "anomalies": [
    {
      "resource_id": "i-0abc123",
      "type": "idle_instance",
      "confidence": 0.91,
      "cost_impact_usd": 2.40,
      "recommended_action": "stop_instance",
      "auto_execute": false,
      "claude_summary": "Your EC2 instance i-0abc123 has been idle for 47 minutes..."
    }
  ]
}
```

### POST /api/remediate
```json
// Request:
{ "resource_id": "i-0abc123", "action": "stop_instance" }
// Response:
{ "success": true, "before_cost": 2.40, "after_cost": 0.00, "action_taken": "stop_instance" }
```

---

## Switching From Mock to Real Data

When the backend is ready, the swap is one line per component:

```javascript
// BEFORE (mock — currently active):
const forecastData = [...hardcodedMockData];

// AFTER (real):
import { api } from '../api/client';
const { data, loading } = usePolling(api.getMetrics, 10000);
```

Each component currently has mock data inline. Replace it with the `usePolling` hook + `api` calls.

---

## Pages & What They Show

### Page 1: Dashboard (`/`)
- 3 MetricCards: Current Hourly Cost ($0.032/hr), Active Anomalies (3), Auto-Remediations (12 today)
- ForecastChart: Area chart with actual cost (blue solid) + Prophet forecast (purple dashed) + NOW reference line
- RemediationTable: Recent remediations with status badges (Success/Remediation)
- AnomalyFeed: Sidebar list of active anomalies with severity, confidence %, cost impact

### Page 2: Anomaly Detection (`/anomalies`)
- CostDriftChart: 24h bar chart showing cost deviation from baseline (red bars = negative drift)
- Quick stats: 3 Active Detections / 28 Auto-Resolved (7d) — clickable toggle cards
- DetectionFeed: Full anomaly cards with:
  - Severity badge (CRITICAL / HIGH / MEDIUM)
  - Animated confidence progress bar
  - Cost Impact value
  - Claude Intelligence summary (glassmorphic sub-card with gradient AI orb)
  - Investigate (ghost) + Auto-Fix (primary) CTAs
- Fleet optimization CTA at bottom

### Page 3: Automation & Optimization (`/automation`)
- Auto Mode toggle (ON/OFF) in header
- SavingsHero: $84,291 MTD savings with sub-metrics
- EfficiencyGauge: Animated circular donut chart (96.2/100)
- SpendGapChart: Unoptimized (red) vs Optimized (green) area chart
- AutonomousLog: Vertical timeline of system actions
- ClusterGrid: 14-node interactive grid with CPU/mem utilization bars, status-colored borders, glassmorphic hover tooltips

### Page 4: Resource Detail (`/resources/:id`)
- Back to Dashboard link
- Resource header card: Compute-Cluster-Alpha, description, region, status
- CostUtilChart: 72-hour cost line chart with red anomaly dot marker
- AnomalyLog: Vertical timeline (red/green/blue dots) of anomaly events
- RemediationEvents: Auto-remediation actions table
- IntelligenceInsight: Glassmorphic AI card with breathing gradient orb, predictive recommendation, CTA buttons

### Page 5: Reports (`/reports`) — Placeholder
- Coming soon message

---

## Key Component Behavior Notes

### DetectionCard (the "judge moment" component)
The `claude_summary` field comes pre-generated from the ML module via Claude API. The frontend just renders it — no API call needed from the frontend side. The card shows:
1. Severity badge + type label
2. Animated confidence progress bar (fills in on mount)
3. Cost impact
4. Claude Intelligence sub-card (glassmorphic, gradient AI orb icon)
5. Two CTAs: "Investigate" (ghost button) and "Auto-Fix" (gradient primary button)

After clicking "Auto-Fix": POST to `/api/remediate`, then display before → after cost.

### ClusterGrid
Each node square shows two tiny bars (CPU and memory) with color-coded borders:
- Green border: healthy
- Blue border: warning
- Red border + glow: overloaded
- Gray border: idle

Hover shows a glassmorphic tooltip with node ID, CPU%, Mem%, status.

### AIBrainPill
Floating pill in the top bar. Has a breathing scale animation (1.0 → 1.05) and a gradient orb icon (secondary → tertiary radial gradient). Always visible.

---

## Remaining Work Checklist

- [ ] Swap mock data → real API calls (one `usePolling` call per data source)
- [ ] Wire Auto-Fix button → POST `/api/remediate` → show before/after
- [ ] Add favicon
- [ ] Test at 1920×1080 (judge's screen resolution)
- [ ] Handle loading states (skeleton cards while polling starts)
- [ ] Handle error states (backend not reachable → show mock data fallback)
- [ ] Add a "Spike Warning" alert banner when `spike_warning: true` in forecast
- [ ] Test demo flow: anomaly appears → Claude summary visible → click Auto-Fix → cost drops to $0

---

## Coordination Notes

- The design system is fully implemented from the Stitch project in `tailwind.config.js`
- Backend API contract and all response shapes are in `PROJECT_MASTER.md`
- The `claude_summary` field on anomalies is a pre-generated string from the ML module — you just render it
- Tell the team when the dashboard is connected to real data and demo-ready
