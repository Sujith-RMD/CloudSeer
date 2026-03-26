# Full-Stack Starter (React + FastAPI)

## Project Structure

- `frontend/` - React + Vite + Tailwind CSS + shadcn/ui
- `backend/` - FastAPI backend

## Backend Setup

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
.\.venv\Scripts\uvicorn app:app --host 127.0.0.1 --port 5000 --reload
```

Backend runs at `http://127.0.0.1:5000`.

## Frontend Setup

```powershell
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173` and fetches from backend route `GET /api/hello`.
