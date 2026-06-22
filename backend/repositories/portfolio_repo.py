from db import supabase
from typing import Literal

def create(source: Literal["groww", "indmoney"]) -> str:
    res = supabase.table("portfolios").insert({"source": source}).execute()
    return res.data[0]["id"]

def get_max_xirr() -> float | None:
    rows = supabase.table("portfolio_summary").select("xirr").execute().data
    vals = [r["xirr"] for r in rows if r.get("xirr") is not None]
    return max(vals) if vals else None

def upsert_summary(portfolio_id: str, total_invested: float, total_current_value: float,
                   xirr: float | None = None) -> None:
    supabase.table("portfolio_summary").upsert({
        "portfolio_id": portfolio_id,
        "total_invested": total_invested,
        "total_current_value": total_current_value,
        "xirr": xirr,
    }, on_conflict="portfolio_id").execute()
