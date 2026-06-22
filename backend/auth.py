"""Shared-secret bearer auth. Single-user app: one token guards every endpoint.

If APP_API_TOKEN is unset (e.g. pure local dev), auth is disabled so the app
still runs out of the box.
"""
import os
from fastapi import Header, HTTPException

_TOKEN = os.environ.get("APP_API_TOKEN")


def require_token(authorization: str = Header(default="")) -> None:
    if not _TOKEN:
        return
    if authorization != f"Bearer {_TOKEN}":
        raise HTTPException(status_code=401, detail="Unauthorized")
