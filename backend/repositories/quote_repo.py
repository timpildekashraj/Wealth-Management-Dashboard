from db import supabase


def upsert(asset_id: str, price: float, prev_close: float | None,
           day_change_pct: float | None, source: str) -> None:
    supabase.table("price_quotes").upsert({
        "asset_id": asset_id,
        "price": price,
        "prev_close": prev_close,
        "day_change_pct": day_change_pct,
        "source": source,
    }, on_conflict="asset_id").execute()


def get_map() -> dict[str, dict]:
    rows = supabase.table("price_quotes").select("*").execute().data
    return {r["asset_id"]: r for r in rows}
