# EventCheck — Frontend

Student club event ticketing & cryptographically signed QR-code access control platform built with **React + Vite**, **Tailwind CSS v4**, **Framer Motion**, **React Router**, **Axios**, **qrcode.react**, and **html5-qrcode**.

## Quick Start

```bash
cd eventcheck
npm install
npm run dev
```

Copy `.env.example` to `.env` if you customize backend settings.

## Environment Variables

| Variable | Description | Default |
| --- | --- | --- |
| `VITE_API_BASE_URL` | FastAPI / DRF REST API base URL | `http://localhost:8000/api/v1` |
| `VITE_API_HEALTH_URL` | Backend `/health` URL for Render cold-start feedback | `http://localhost:8000/health` |
| `VITE_USE_MOCK_API` | Use isolated mock adapter (`true` / `false`) | `false` (`.env` local preview: `true`) |
| `VITE_AUTH_USE_COOKIES` | Set `true` for HttpOnly cookie auth instead of Bearer JWT | `false` |
| `VITE_ALLOW_ORGANIZER_SIGNUP` | Allow organizer role signup (must match backend policy) | `false` |
| `VITE_OPEN_METEO_URL` | Free Open-Meteo API endpoint | `https://api.open-meteo.com/v1/forecast` |

## Preview Demo Accounts (`VITE_USE_MOCK_API=true`)

- **Participant:** `participant@eventcheck.dz` / `EventCheck2026!`
- **Organizer:** `organizer@eventcheck.dz` / `EventCheck2026!`

## Quality Scripts

```bash
npm run lint          # ESLint check
npm run format:check  # Prettier verification
npm run build         # Production Vite bundle
```

## Expected Backend REST Contract

- `POST /auth/login` · `POST /auth/register` · `GET /auth/me` · `POST /auth/logout` · `GET /health`
- `GET /events` · `GET /events/:id` · `GET /organizer/events` · `GET /organizer/dashboard`
- `POST /events` · `PUT /events/:id` · `DELETE /events/:id` · `GET /events/:id/attendees`
- `POST /events/:eventId/reserve` · `GET /tickets/me` · `GET /tickets/:id` · `POST /tickets/scan`

> Note: Cryptographic QR signing/verification, atomic quota checks, one-ticket-per-user-per-event enforcement, and RBAC authorization **must** always be enforced by the backend server.
