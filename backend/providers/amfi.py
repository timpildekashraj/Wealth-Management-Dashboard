"""Free Indian mutual-fund NAVs via mfapi.in (sourced from AMFI).

Scheme resolution matches a Groww scheme name against the AMFI scheme list and
caches the numeric scheme code. NAV is published once per day (no intraday).
"""
import re
import httpx

_SEARCH_URL = "https://api.mfapi.in/mf/search"
_NAV_URL = "https://api.mfapi.in/mf/{code}"


def resolve(scheme_name: str) -> str | None:
    """Match a scheme name to an AMFI scheme code (best first result)."""
    try:
        r = httpx.get(_SEARCH_URL, params={"q": _clean_name(scheme_name)}, timeout=10)
        r.raise_for_status()
        results = r.json()
        return str(results[0]["schemeCode"]) if results else None
    except (httpx.HTTPError, ValueError, KeyError, IndexError):
        return None


def get_nav(scheme_code: str) -> dict | None:
    """Return {price, prev_close, day_change_pct} from the latest two NAVs."""
    try:
        r = httpx.get(_NAV_URL.format(code=scheme_code), timeout=10)
        r.raise_for_status()
        data = r.json().get("data", [])
        if not data:
            return None
        price = float(data[0]["nav"])
        prev = float(data[1]["nav"]) if len(data) > 1 else None
        change = ((price - prev) / prev * 100) if prev else None
        return {"price": price, "prev_close": prev, "day_change_pct": change}
    except (httpx.HTTPError, ValueError, KeyError, IndexError, ZeroDivisionError):
        return None


def _clean_name(name: str) -> str:
    """Drop plan/option qualifiers that hurt fuzzy matching on mfapi."""
    name = re.sub(r"\b(direct|regular|growth|idcw|dividend|plan|option)\b", "",
                  name, flags=re.IGNORECASE)
    return re.sub(r"\s+", " ", name).strip()
