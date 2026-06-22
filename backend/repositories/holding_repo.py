from db import supabase

def bulk_upsert(rows: list[dict]) -> None:
    supabase.table("holdings").upsert(rows, on_conflict="portfolio_id,asset_id").execute()

def get_by_portfolio(portfolio_id: str) -> list[dict]:
    return supabase.table("holdings").select("*, assets(*)").eq("portfolio_id", portfolio_id).execute().data

def get_all() -> list[dict]:
    return supabase.table("holdings").select("*, assets(*), portfolios(source)").execute().data


def update_valuation(holding_id: str, current_price: float, current_value: float,
                     gain_loss: float) -> None:
    supabase.table("holdings").update({
        "current_price": current_price,
        "current_value": current_value,
        "gain_loss": gain_loss,
    }).eq("id", holding_id).execute()
