# EventCheck Deployment Guide (100% Free Tier)

## 1. Database — Neon or Supabase (PostgreSQL)
1. Create a free PostgreSQL project on [Neon](https://neon.tech) or [Supabase](https://supabase.com).
2. Copy the connection URI (`postgresql+psycopg://...`).

## 2. Backend — Render Web Service
1. Create a **New Web Service** connected to your GitHub repo, root directory: `backend`.
2. Build command: `pip install -r requirements.txt`
3. Start command: `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Set environment variables (never commit real secrets):
   - `DATABASE_URL`
   - `JWT_SECRET_KEY` (64+ random characters)
   - `QR_HMAC_SECRET` (64+ random characters)
   - `CORS_ORIGINS=https://your-frontend.vercel.app`
   - `ALLOW_ORGANIZER_SIGNUP=false`
5. Verify `/health` and interactive OpenAPI docs at `/docs`.

## 3. Frontend — Vercel / Cloudflare Pages
1. Root directory: `frontend`
2. Build command: `npm run build`, output directory: `dist`
3. Environment variables:
   - `VITE_API_BASE_URL=https://your-backend.onrender.com/api/v1`
   - `VITE_API_HEALTH_URL=https://your-backend.onrender.com/health`
   - `VITE_USE_MOCK_API=false`
