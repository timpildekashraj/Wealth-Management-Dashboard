"""Free Yahoo Finance access for live quotes and ISIN/name -> ticker resolution.

No API key required. Uses public endpoints; tolerant of failures (returns None).
"""
import httpx

_HEADERS = {"User-Agent": "Mozilla/5.0 (compatible; WealthIntelligence/1.0)"}
_SEARCH_URL = "https://query2.finance.yahoo.com/v1/finance/search"
_QUOTE_URL = "https://query1.finance.yahoo.com/v7/finance/quote"

# Map our internal exchange codes to Yahoo ticker suffixes (US needs none).
_SUFFIX: dict[str, str] = {"NSE": ".NS", "BSE": ".BO"}


def search_symbol(query: str) -> str | None:
    """Resolve an ISIN or instrument name to a Yahoo ticker symbol."""
    try:
        r = httpx.get(_SEARCH_URL, params={"q": query, "quotesCount": 1, "newsCount": 0},
                      headers=_HEADERS, timeout=10)
        r.raise_for_status()
        quotes = r.json().get("quotes", [])
        return quotes[0].get("symbol") if quotes else None
    except (httpx.HTTPError, ValueError, KeyError):
        return None


def to_yahoo_symbol(symbol: str, exchange: str | None) -> str:
    """Build a Yahoo ticker for a known ticker symbol plus optional exchange suffix."""
    suffix = _SUFFIX.get(exchange or "", "")
    return symbol if symbol.endswith(suffix) or not suffix else f"{symbol}{suffix}"


def get_quote(yahoo_symbol: str) -> dict | None:
    """Return {price, prev_close, day_change_pct} for a Yahoo ticker, or None."""
    try:
        r = httpx.get(_QUOTE_URL, params={"symbols": yahoo_symbol},
                      headers=_HEADERS, timeout=10)
        r.raise_for_status()
        results = r.json().get("quoteResponse", {}).get("result", [])
        if not results:
            return None
        q = results[0]
        price = q.get("regularMarketPrice")
        if price is None:
            return None
        return {
            "price": float(price),
            "prev_close": _opt_float(q.get("regularMarketPreviousClose")),
            "day_change_pct": _opt_float(q.get("regularMarketChangePercent")),
        }
    except (httpx.HTTPError, ValueError, KeyError):
        return None


def _opt_float(value) -> float | None:
    return float(value) if value is not None else None
