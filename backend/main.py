import os
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from routers import ingest, portfolio, insights, chat
from auth import require_token

app = FastAPI(title="Wealth Intelligence API")

_origins = [o.strip() for o in os.environ.get("CORS_ORIGINS", "").split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_origin_regex=r"http://localhost:\d+",
    allow_methods=["*"],
    allow_headers=["*"],
)

_guard = [Depends(require_token)]

app.include_router(ingest.router, prefix="/ingest", tags=["ingest"], dependencies=_guard)
app.include_router(portfolio.router, prefix="/portfolio", tags=["portfolio"], dependencies=_guard)
app.include_router(insights.router, prefix="/insights", tags=["insights"], dependencies=_guard)
app.include_router(chat.router, prefix="/chat", tags=["chat"], dependencies=_guard)
