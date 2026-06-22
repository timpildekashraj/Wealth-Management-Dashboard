"""Live price refresh: resolve each holding's market symbol, fetch a live quote,
cache it, and recompute holding valuations against live prices.

Symbol resolution is cached on the asset row so subsequent refreshes are cheap.
Free sources only (Yahoo Finance for stocks/ETFs, mfapi/AMFI for mutual funds).
"""
import re
from providers import yahoo, amfi
from repositories import holding_repo, quote_repo, asset_repo

_ISIN_RE = re.compile(r"^[A-Z]{2}[A-Z0-9]{9}[0-9]$")


def refresh_prices() -> dict:
    """Refresh quotes for every distinct asset across all holdings."""
    holdings = holding_repo.get_all()
    seen: set[str] = set()
    updated, failed = 0, 0

    for h in holdings:
        asset = h.get("assets") or {}
        asset_id = h["asset_id"]
        if asset_id in seen:
            continue
        seen.add(asset_id)

        quote = _resolve_and_quote(asset_id, asset)
        if quote is None:
            failed += 1
            continue
        quote_repo.upsert(asset_id, quote["price"], quote.get("prev_close"),
                          quote.get("day_change_pct"), quote["source"])
        updated += 1

    _recompute_holdings(holdings)
    return {"assets_refreshed": updated, "assets_failed": failed}


def _resolve_and_quote(asset_id: str, asset: dict) -> dict | None:
    """Resolve a symbol (caching the mapping) and return a live quote with source."""
    if asset.get("asset_type") == "mf":
        code = asset.get("amfi_scheme_code") or amfi.resolve(asset.get("name", ""))
        if not code:
            return None
        if code != asset.get("amfi_scheme_code"):
            asset_repo.set_resolution(asset_id, amfi_scheme_code=code)
        nav = amfi.get_nav(code)
        return {**nav, "source": "amfi"} if nav else None

    yahoo_symbol = asset.get("yahoo_symbol") or _resolve_yahoo(asset)
    if not yahoo_symbol:
        return None
    if yahoo_symbol != asset.get("yahoo_symbol"):
        asset_repo.set_resolution(asset_id, yahoo_symbol=yahoo_symbol)
    quote = yahoo.get_quote(yahoo_symbol)
    return {**quote, "source": "yahoo"} if quote else None


def _resolve_yahoo(asset: dict) -> str | None:
    """ISIN-style symbols need a search lookup; plain tickers get an exchange suffix."""
    symbol = (asset.get("symbol") or "").strip().upper()
    isin = asset.get("isin") or (symbol if _ISIN_RE.match(symbol) else None)
    if isin:
        return yahoo.search_symbol(isin)
    if symbol:
        return yahoo.to_yahoo_symbol(symbol, asset.get("exchange"))
    return None


def _recompute_holdings(holdings: list[dict]) -> None:
    """Rewrite current_price/current_value/gain_loss from cached live quotes."""
    quotes = quote_repo.get_map()
    for h in holdings:
        q = quotes.get(h["asset_id"])
        if not q:
            continue
        price = q["price"]
        value = price * h["quantity"]
        holding_repo.update_valuation(
            h["id"], price, value, value - h["avg_cost"] * h["quantity"])
