from db import supabase
from models.asset import AssetIn

def upsert(asset: AssetIn) -> str:
    res = supabase.table("assets").upsert(asset.model_dump(), on_conflict="symbol").execute()
    return res.data[0]["id"]

def get_id_by_symbol(symbol: str) -> str | None:
    res = supabase.table("assets").select("id").eq("symbol", symbol).limit(1).execute()
    return res.data[0]["id"] if res.data else None


def set_resolution(asset_id: str, **fields: str | None) -> None:
    """Persist resolved mapping fields (yahoo_symbol, amfi_scheme_code, isin)."""
    patch = {k: v for k, v in fields.items() if v is not None}
    if patch:
        supabase.table("assets").update(patch).eq("id", asset_id).execute()
