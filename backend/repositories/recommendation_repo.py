from db import supabase


def replace_for_assets(rows: list[dict]) -> None:
    """Insert a fresh batch of recommendations (latest per asset wins by created_at)."""
    if rows:
        supabase.table("recommendations").insert(rows).execute()


def latest_map() -> dict[str, dict]:
    rows = (supabase.table("recommendations")
            .select("*").order("created_at", desc=True).execute().data)
    out: dict[str, dict] = {}
    for r in rows:
        out.setdefault(r["asset_id"], r)
    return out
