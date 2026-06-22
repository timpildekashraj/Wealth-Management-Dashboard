# Deployment

Frontend on **Vercel**, FastAPI backend on **Render** (free), database on **Supabase**.

## 1. Supabase (database)

1. Create a project; open the SQL editor and run `backend/schema.sql`.
2. If your tables already existed, run the migration lines at the bottom of `schema.sql`
   to add `isin`, `yahoo_symbol`, `amfi_scheme_code` and create `price_quotes` /
   `recommendations`.
3. Copy the project URL and the **service** key for the backend env vars.

## 2. Backend → Render

1. New → Web Service, point at this repo. `render.yaml` configures it
   (root `backend/`, `uvicorn main:app`).
2. Set env vars (Render dashboard, all "sync: false"):
   - `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `GEMINI_API_KEY`
   - `APP_API_TOKEN` — any long random string (shared with the frontend)
   - `CORS_ORIGINS` — your Vercel URL, e.g. `https://your-app.vercel.app`
3. Note the service URL, e.g. `https://wealth-intelligence-api.onrender.com`.

> Free Render instances sleep when idle; the first request after a nap is slow. The app
> fetches prices on demand, so no always-on cron is required.

## 3. Frontend → Vercel

1. Import the repo; set the project root to `frontend/`.
2. Environment variables:
   - `BACKEND_URL` — the Render URL (server-side; the `/api` proxy uses it)
   - `APP_API_TOKEN` — same value as on Render
   - `APP_PASSWORD` — the single login password
   - `SESSION_SECRET` — any long random string (signs the session cookie)
3. Deploy. Visit the site → you'll be sent to `/login`.

## Local development

- Backend: `cd backend && pip install -r requirements.txt && uvicorn main:app --reload`
  (with a local `.env`). Leave `APP_API_TOKEN` unset to disable auth locally.
- Frontend: `cd frontend && npm install && npm run dev`. Set `BACKEND_URL=http://localhost:8000`
  in `frontend/.env.local` (plus `APP_PASSWORD` / `SESSION_SECRET` to test the login gate).
