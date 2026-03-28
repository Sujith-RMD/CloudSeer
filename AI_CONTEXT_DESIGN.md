# AI Context - Design

Date: March 28, 2026
Scope: Implemented UI language, interaction model, and design maturity state.

## 1) Product Experience Intent

CloudSeer is intentionally designed as a live operations cockpit, not a static reporting dashboard.

Design goals:

- immediate signal recognition under pressure
- high readability of anomaly confidence and actionability
- clear contrast between normal state and risk state
- perceived liveness through purposeful motion

## 2) Visual Language in Production

### Core look and feel

- Dark layered surfaces.
- Glass-like cards and translucent overlays.
- Glow-driven accent lighting around critical metrics and status chips.
- Strong semantic color coding.

### Semantic color mapping

- Blue tones: prediction, active system intelligence, primary UI affordances.
- Green tones: savings, healthy state, successful remediations.
- Red/coral tones: anomaly severity, urgency, risk callouts.
- Muted neutrals: dense information areas and background containment.

### Motion language

- Complex CSS Keyframes driving immersive experiences (`shimmerSlide`, `floatOrb`, `pulse-glow`).
- Active background ambient orbs that drift and breathe randomly behind glass cards.
- Screen layouts feature a scan-line cockpit overlay with fine noise textures to feel like a high-tech terminal.
- Text shadows are used actively for `text-glow` primitives on metric focal points.

## 3) Information Architecture by Page

### Dashboard

- KPI cards for spend, anomaly count, and automation outcomes.
- Forecast chart mapping a focused 4-hour window horizon, blending seamless data transitions with 12-hour AM/PM formatting.
- Anomaly feed with direct remediation trigger.
- Remediation table connected to real backend SQLite history to view log operations dynamically.

### Anomalies

- Detection-focused layout with confidence/severity emphasis.
- Feed cards prioritized for urgency and recommended action.
- Context CTA to move from alert to optimization strategy.

### Automation

- Narrative page framing autonomous optimization outcomes.
- Auto-mode interaction state and efficiency storytelling.

### Resource Detail

- Resource-centric drilldown with cost and anomaly events.
- Decision-oriented snapshot for one resource timeline.

### Reports

- Route is present; design shell exists for reporting workflow expansion.

## 4) Design System Anchors in Repo

- Token/config layer: `frontend/tailwind.config.js`
- Global atmospheric styles: `frontend/src/index.css`
- Shared primitives: `frontend/src/components/common/`
- Shell/navigation composition: `frontend/src/components/layout/`

## 5) UX Strengths Today

1. Clear visual hierarchy for mission-critical information.
2. Cohesive aesthetic identity across pages.
3. Strong affordances around anomaly and remediation interactions.
4. Data + action presented in one view path.

## 6) UX/Design Gaps Today

1. Reports route lacks depth for executive storytelling exports.
2. Accessibility validation is not yet documented as a formal audit.
3. Some pages still mix live operational data with static/demo values.
4. Mobile/on-call specific interaction tuning needs dedicated pass.

## 7) Design Guidance for AI Assistants

When proposing UI changes, preserve:

- semantic status color intent
- high contrast in anomaly and action regions
- concise operator-first copywriting
- low-friction path from detection to remediation

Avoid regressing CloudSeer into generic neutral dashboard UI.

## 8) Next Design Priorities

1. Define report templates for shareable finance/ops narratives.
2. Add explicit accessibility baseline and component checklists.
3. Introduce compact operational mode for smaller viewports.
4. Standardize remediation confirmation and audit-trail UX patterns.
