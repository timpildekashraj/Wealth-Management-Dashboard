from db import supabase

def bulk_insert(rows: list[dict]) -> None:
    if rows:
        supabase.table("transactions").insert(rows).execute()

def get_by_portfolio(portfolio_id: str) -> list[dict]:
    return supabase.table("transactions").select("*, assets(symbol, name)").eq("portfolio_id", portfolio_id).execute().data
