# EventCheck — Full-Stack QR Ticketing & Access Control

> Complete student event management platform with **FastAPI**, **SQLAlchemy + Alembic**, **PostgreSQL / SQLite**, **HMAC-SHA256 signed QR codes**, **Open-Meteo live weather**, and a **React + Vite + Tailwind v4 + Framer Motion** frontend dressed in the **Midnight Orchid & Velvet Rose** editorial theme.

## Project Structure

```text
eventcheck/
├── frontend/          # React 18 + Vite + Tailwind CSS v4 + Framer Motion
├── backend/           # FastAPI + SQLAlchemy 2.0 + Alembic + pytest
├── docs/              # 6 UML Mermaid diagrams, ADR.md, DEPLOYMENT.md
├── .github/workflows/ # CI pipeline (ruff, black, pytest, eslint, prettier, build)
└── docker-compose.yml # Optional local PostgreSQL + Backend + Frontend stack
```

## Quick Start (Local Development)

### 1. Start the Backend (FastAPI + SQLite)
```powershell
cd C:\Users\KEROR\eventcheck\backend
.\.venv\Scripts\activate
alembic upgrade head
python seed.py
uvicorn app.main:app --reload --port 8000
```
- API root: `http://localhost:8000`
- Interactive Swagger docs: `http://localhost:8000/docs`
- Health check: `http://localhost:8000/health`

### 2. Start the Frontend (React + Vite)
```powershell
cd C:\Users\KEROR\eventcheck\frontend
npm run dev
```
- App: `http://localhost:5173` (already wired to `http://localhost:8000/api/v1` via `.env`)

## Demo Accounts (Seeded by `backend/seed.py`)

| Role | Email | Password |
| --- | --- | --- |
| **Participant** | `participant@eventcheck.dz` | `EventCheck2026!` |
| **Organizer** | `organizer@eventcheck.dz` | `EventCheck2026!` |

## Key Engineering Highlights
- **Atomic Zero-Overbooking:** Conditional SQL update (`sold < quota`) + `UNIQUE(event_id, user_id)` constraint.
- **Cryptographic Anti-Fraud QR:** Real `HMAC-SHA256` signatures with constant-time verification and atomic `VALIDE → UTILISE` state transition; repeat scans return **`Déjà scanné à HH:MM`**.
- **Strict RBAC & Ownership:** JWT Bearer auth (`bcrypt` password hashing), separate participant & organizer dashboards, server-side ownership checks.
- **Open-Meteo Integration:** Live 7-day forecast for outdoor events with 6s timeout & 15-minute cache.

## Verification Commands
```powershell
# Backend
cd backend && .\.venv\Scripts\ruff.exe check . && .\.venv\Scripts\pytest.exe

# Frontend
cd frontend && npm run lint && npm run format:check && npm run build
```
