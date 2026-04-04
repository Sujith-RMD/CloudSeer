<div align="center">
  <h1>🌩️ CloudSeer</h1>
  <p><strong>Proactive Cloud Cost Intelligence & Auto-Remediation Platform</strong></p>
  <p>🥉 <strong>3rd Place Winner @ TechSolstice — MIT BLR's Biggest Tech Fest Hackathon</strong></p>

  <p>
    <a href="#features">Features</a> •
    <a href="#quick-start">Quick Start</a> •
    <a href="#architecture">Architecture</a> •
    <a href="#api-reference">API Overview</a> •
    <a href="#documentation">Documentation</a>
  </p>
</div>

---

**CloudSeer** is a next-generation cloud cost intelligence platform that shifts cloud cost management from *reactive* monthly reviews to *proactive* real-time control. By continuously ingesting AWS telemetry (such as CloudWatch CPU metrics), CloudSeer estimates costs, detects anomalies using Machine Learning, models near-term spending forecasts, and enables **one-click auto-remediation** directly from a modern React dashboard.

## ✨ Features

- **Real-Time Telemetry Ingestion:** Continuous background polling of AWS CloudWatch metrics.
- **Cost Estimation:** Translates raw resource utilization into immediate USD cost-impact metrics.
- **ML Anomaly Detection:** Utilizes Local Outlier Factor (LOF) algorithms to detect idle resources or unexpected utilization spikes.
- **AI-Powered Forecasting:** Leverages Prophet to model continuous cost trajectories and provide early spike warnings.
- **One-Click Remediation:** Stop expensive or idle EC2 instances instantly via the API and operator console.
- **Seamless Operator Console:** A gorgeous React-based control plane featuring Recharts visualization and Framer Motion animations.
- **GenAI Summaries:** Integrates with Anthropic's Claude to provide human-readable root-cause analyses of anomalous events.

## 🛠️ Technology Stack

| Layer          | Technologies Used                                                                                   |
| -------------- | --------------------------------------------------------------------------------------------------- |
| **Frontend**   | React 18, Vite 5, React Router 7, Tailwind CSS, Recharts, Framer Motion                             |
| **Backend**    | Python 3, FastAPI, Uvicorn, Boto3 (AWS SDK), SQLite, Pydantic                                       |
| **Machine Learning**| scikit-learn, LOF, Prophet, pandas, numpy                                           |

## 🚀 Quick Start

### 1. Start the Backend

The Python backend runs the API, machine learning inference, and the automated AWS polling loop.

```bash
cd backend
python -m venv venv
# On Windows: venv\Scripts\activate
# On Mac/Linux: source venv/bin/activate

pip install -r requirements.txt
```

Create a `backend/.env` file with your credentials:
```env
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
# Default region if omitted is ap-south-1
AWS_DEFAULT_REGION=ap-south-1
ANTHROPIC_API_KEY=your_anthropic_key
```

Run the API:
```bash
uvicorn api.main:app --reload --port 8000
```

### 2. Start the Frontend

The Vite dev server runs the high-performance React dashboard.

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at [http://localhost:5173](http://localhost:5173). 

> **Note:** The frontend strictly communicates with the backend available at `http://localhost:8000`.

## 🏗️ Architecture

```mermaid
graph LR
  A[AWS CloudWatch] -->|poll_aws every 60s| B(Backend: API & Poller)
  B --> C[(SQLite: cloudseer.db)]
  C --> D[ML: LOF & Prophet]
  D --> B
  B -->|REST API| E[Frontend: React Dashboard]
  E -->|remediate intent| B
  B -->|StopInstance| A
```

## 📡 API Overview

Base URL: `http://localhost:8000`

- `GET /api/metrics`: Polls the database for real-time cost and telemetry metrics.
- `GET /api/forecast`: Runs Prophet modeling over historical data to return dynamic forecasts and spike warnings.
- `GET /api/anomalies`: Runs Local Outlier Factor (LOF) inference and generates AI-driven summaries of cost drift.
- `POST /api/remediate`: Executes a state-mutating remediation against the AWS cloud (e.g. stopping an idle EC2 instance).
- `GET /api/remediations`: Returns a historical log of system-applied remediations.

## 📚 Technical Documentation Map

For AI agents and new contributors diving deep into the codebase, refer to the source-of-truth documents:

- 📖 **`PROJECT_MASTER.md`**: Full end-to-end product context and platform architecture.
- ⚙️ **`AI_CONTEXT_BACKEND.md`**: API contracts, storage engine, background polling, and AWS remediation behavior.
- 🎨 **`AI_CONTEXT_FRONTEND.md`**: Routes, data fetching, component catalog, and UX behavior.
- 🧠 **`AI_CONTEXT_ML.md`**: Anomaly detection logic, forecast pipeline details, and ML ops backlog.
- ✨ **`AI_CONTEXT_DESIGN.md`**: The visual system, CSS layout structures, and behavioral animations.
- 🎬 **`demo_script.md`**: Prescribed narrative for platform demonstrations.

## 🛡️ Best Practices & Known Constraints

- **Demo State:** Currently, the platform operates against hardcoded core variables (e.g., specific EC2 instance IDs and `localhost:8000` base URLs) for demo stability. 
- **Database:** Time-series telemetry currently utilizes local SQLite. For scale, this should migrate to a dedicated time-series engine (e.g., TimescaleDB).
- **Security:** Do not commit your `.env` files. Ensure you have properly scoped AWS IAM roles exclusively permitting necessary read (CloudWatch) and limited write (EC2 Stop) states.

---
*Built to transform cloud bills into proactive engineering action.*
