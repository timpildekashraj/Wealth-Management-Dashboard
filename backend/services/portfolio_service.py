from repositories import holding_repo, portfolio_repo, quote_repo
from models.portfolio import SummaryOut


def get_holdings() -> list[dict]:
    """Holdings enriched with the latest live day-change and quote freshness."""
    holdings = holding_repo.get_all()
    quotes = quote_repo.get_map()
    for h in holdings:
        q = quotes.get(h["asset_id"])
        h["day_change_pct"] = q.get("day_change_pct") if q else None
        h["priced_at"] = q.get("as_of") if q else None
    return holdings


def get_summary() -> SummaryOut:
    holdings = get_holdings()
    total_invested = sum(h["avg_cost"] * h["quantity"] for h in holdings)
    total_current = sum(h["current_value"] or 0 for h in holdings)
    total_gain = total_current - total_invested

    day_change = 0.0
    prev_total = 0.0
    for h in holdings:
        val = h["current_value"] or 0
        pct = h.get("day_change_pct")
        if pct is not None and val:
            prev = val / (1 + pct / 100)
            day_change += val - prev
            prev_total += prev
    day_change_pct = (day_change / prev_total * 100) if prev_total else None

    by_type: dict[str, float] = {}
    by_exchange: dict[str, float] = {}
    by_category: dict[str, float] = {}
    for h in holdings:
        asset = h.get("assets") or {}
        val = h["current_value"] or 0
        by_type[asset.get("asset_type", "unknown")] = by_type.get(asset.get("asset_type", "unknown"), 0) + val
        if asset.get("exchange"):
            by_exchange[asset["exchange"]] = by_exchange.get(asset["exchange"], 0) + val
        if asset.get("sub_category"):
            by_category[asset["sub_category"]] = by_category.get(asset["sub_category"], 0) + val

    priced = [h["priced_at"] for h in holdings if h.get("priced_at")]

    return SummaryOut(
        total_invested=total_invested,
        total_current_value=total_current,
        total_gain_loss=total_gain,
        total_day_change=day_change,
        total_day_change_pct=day_change_pct,
        holdings_count=len(holdings),
        xirr=portfolio_repo.get_max_xirr(),
        last_priced_at=max(priced) if priced else None,
        allocation_by_type=by_type,
        allocation_by_exchange=by_exchange,
        allocation_by_category=by_category,
    )
