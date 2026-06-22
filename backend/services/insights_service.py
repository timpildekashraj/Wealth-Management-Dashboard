"""AI portfolio advisor backed by Gemini with Google Search grounding.

Produces, in one cached call: a short narrative summary, the day's top movers with
real-world reasons, and per-holding buy/sell/hold recommendations with rationale.
Advice only — the assistant never places trades. Results are cached per day in
`ai_insights` (keyed by an MD5 of the holdings snapshot) to limit API usage.
"""
import os, re, json, hashlib
from datetime import date
import google.generativeai as genai
from db import supabase
from repositories import recommendation_repo

genai.configure(api_key=os.environ["GEMINI_API_KEY"])
_MODEL = "gemini-flash-latest"

_EMPTY = {"summary": [{"title": "No data",
                       "description": "Import a CSV to generate insights."}],
          "movers": [], "recommendations": []}


def _clean(text: str) -> str:
    return re.sub(r"^```(?:json)?\s*|\s*```$", "", text.strip())


def _generate(prompt: str) -> str:
    """Generate with search grounding when available; degrade gracefully if not."""
    for tools in ("google_search_retrieval", "google_search", None):
        try:
            model = genai.GenerativeModel(_MODEL, tools=tools) if tools \
                else genai.GenerativeModel(_MODEL)
            return _clean(model.generate_content(prompt).text)
        except Exception:
            continue
    return ""


def _slim(holdings: list[dict]) -> list[dict]:
    return [{
        "name": h["assets"]["name"],
        "type": h["assets"]["asset_type"],
        "value": h.get("current_value"),
        "gain_loss": h.get("gain_loss"),
        "day_change_pct": h.get("day_change_pct"),
    } for h in holdings]


def get_insights(holdings: list[dict]) -> dict:
    if not holdings:
        return {**_EMPTY, "cached": False}

    slim = _slim(holdings)
    key = hashlib.md5(f"{date.today()}|{slim}".encode()).hexdigest()

    cached = supabase.table("ai_insights").select("response").eq("prompt_hash", key).limit(1).execute()
    if cached.data:
        return {**json.loads(cached.data[0]["response"]), "cached": True}

    prompt = (
        "You are a careful personal portfolio analyst. Use web search to find real, "
        "recent reasons for today's price moves. Return ONLY a JSON object with this shape "
        "and no markdown:\n"
        '{"summary":[{"title":str,"description":str}],'
        '"movers":[{"name":str,"day_change_pct":number,"reason":str}],'
        '"recommendations":[{"name":str,"action":"buy"|"sell"|"hold",'
        '"rationale":str,"confidence":number}]}\n'
        "Rules: summary = exactly 3 items (overview, top risk, top opportunity). "
        "movers = up to 5 holdings with the largest absolute day_change_pct, each reason "
        "tied to a concrete event/news. recommendations = one per holding, action reflects "
        "valuation + momentum + news, confidence in [0,1]. Be concise and specific.\n\n"
        f"Holdings: {slim}"
    )

    text = _generate(prompt)
    try:
        data = json.loads(text)
    except (ValueError, TypeError):
        return {**_EMPTY, "summary": [{"title": "Analysis unavailable",
                "description": "Could not generate insights right now. Try refreshing."}],
                "cached": False}

    supabase.table("ai_insights").insert({"prompt_hash": key, "response": json.dumps(data)}).execute()
    _persist_recommendations(holdings, data.get("recommendations", []))
    return {**data, "cached": False}


def _persist_recommendations(holdings: list[dict], recs: list[dict]) -> None:
    by_name = {h["assets"]["name"]: h["asset_id"] for h in holdings}
    rows = [{
        "asset_id": by_name[r["name"]],
        "action": r.get("action", "hold"),
        "rationale": r.get("rationale", ""),
        "confidence": r.get("confidence"),
    } for r in recs if r.get("name") in by_name]
    recommendation_repo.replace_for_assets(rows)
