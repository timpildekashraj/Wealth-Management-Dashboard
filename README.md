# Wealth Intelligence Dashboard

A personal, AI-powered portfolio management dashboard that unifies your **Groww** (stocks + mutual funds) and **INDmoney** (US ETFs) holdings in one place — with live market data, news-grounded explanations, and buy/sell/hold recommendations.

---

## What it does

- **Unified portfolio view** — import CSV/Excel exports from Groww and INDmoney; all holdings appear in one dashboard
- **Live prices** — fetches real-time quotes via Yahoo Finance (stocks, US ETFs) and AMFI/mfapi (mutual fund NAVs) on demand
- **Today's movers** — see which holdings are up/down today with the actual news reason behind each move
- **AI recommendations** — per-holding buy/sell/hold advice with rationale and confidence score, powered by Gemini + Google Search grounding
- **Portfolio assistant** — a chat interface where you can ask anything: "Should I trim my US ETFs?", "Why is Reliance down today?"
- **Password protected** — single-login gate; backend bearer token never reaches the browser

---

## Tech stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16, React 19, Tailwind v4, Zustand, Recharts, shadcn/ui |
| Backend | Python, FastAPI, pandas, httpx |
| Database | Supabase (Postgres) |
| AI | Google Gemini (with Search grounding) |
| Market data | Yahoo Finance (free), mfapi/AMFI (free) |
| Hosting | Vercel (frontend) + Render (backend) |

---

## Project structure

```
Porfolio/
├── backend/
│   ├── providers/          # Yahoo Finance + AMFI data fetchers
│   ├── parsers/            # Groww + INDmoney CSV/Excel parsers
│   ├── routers/            # FastAPI route handlers
│   ├── services/           # Business logic (market, insights, chat)
│   ├── repositories/       # Supabase data access layer
│   ├── models/             # Pydantic schemas
│   ├── schema.sql          # Database schema + migrations
│   ├── auth.py             # Bearer token dependency
│   ├── main.py             # App entry point
│   ├── render.yaml         # Render deployment config
│   └── requirements.txt
└── frontend/
    ├── app/
    │   ├── dashboard/      # Net worth, movers, allocation charts
    │   ├── import/         # CSV/Excel upload
    │   ├── insights/       # AI analysis + recommendations
    │   ├── chat/           # Portfolio assistant
    │   ├── login/          # Password gate
    │   └── api/[...path]/  # Same-origin proxy to backend
    ├── components/
    ├── lib/                # API client, Zustand store, types, session
    └── proxy.ts            # Next.js 16 auth gate
```

---

## Running locally

### Prerequisites
- Python 3.11+
- Node.js 20+
- A [Supabase](https://supabase.com) project
- A [Gemini API key](https://aistudio.google.com/apikey)

### 1. Database setup

Open your Supabase SQL editor and run `backend/schema.sql` in full.

### 2. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # Mac/Linux
pip install -r requirements.txt
```

Create `backend/.env`:
```
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_KEY=eyJh...
GEMINI_API_KEY=AIza...
APP_API_TOKEN=          # leave blank for local dev
CORS_ORIGINS=           # leave blank for local dev
```

```bash
uvicorn main:app --reload
# API running at http://localhost:8000
# Docs at http://localhost:8000/docs
```

### 3. Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:
```
BACKEND_URL=http://localhost:8000
APP_API_TOKEN=          # leave blank for local dev
APP_PASSWORD=yourpassword
SESSION_SECRET=any-long-random-string
```

```bash
npm run dev
# App running at http://localhost:3000
```

---

## Using the app

1. **Login** at `/login` with your `APP_PASSWORD`
2. **Import** → upload your Groww or INDmoney CSV/Excel export
3. **Dashboard** → click **Refresh prices** to fetch live quotes
4. **AI Insights** → Gemini analyses your live holdings and surfaces movers with reasons + recommendations
5. **Assistant** → ask anything about your portfolio in natural language

---

## Deploying

See [`DEPLOY.md`](./DEPLOY.md) for step-by-step instructions to deploy the backend to **Render** (free tier) and the frontend to **Vercel**.

---

## Supported brokers

| Broker | Stocks | Mutual Funds | US ETFs |
|--------|--------|-------------|---------|
| Groww | ✅ | ✅ | ❌ |
| INDmoney | ✅ | ✅ | ✅ |

---

## Important notes

- **Advice only** — the AI recommends buy/sell/hold with reasoning but never places trades
- **Free data** — Yahoo Finance and AMFI are rate-limited; live prices may have a ~15 min delay for some assets
- **Not financial advice** — all AI-generated content is informational only
