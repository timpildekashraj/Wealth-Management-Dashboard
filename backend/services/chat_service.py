"""Conversational assistant grounded in the user's live holdings + web search.

Stateless: the client sends recent history with each message. Advice only.
"""
from services.insights_service import _generate, _slim
from services.portfolio_service import get_holdings

_SYSTEM = (
    "You are the user's personal portfolio assistant. Answer using their holdings below "
    "and recent web search for live prices and news. Give clear, specific reasoning. You "
    "may suggest buy/sell/hold with justification, but you never execute trades and you "
    "always remind the user that this is not financial advice when recommending an action."
)


def chat(message: str, history: list[dict] | None = None) -> dict:
    holdings = get_holdings()
    context = _slim(holdings) if holdings else "No holdings imported yet."
    convo = "\n".join(f"{m.get('role', 'user')}: {m.get('content', '')}"
                      for m in (history or []))
    prompt = (f"{_SYSTEM}\n\nHoldings: {context}\n\n"
              f"{convo}\nuser: {message}\nassistant:")
    answer = _generate(prompt)
    return {"answer": answer or "Sorry, I couldn't generate a response right now."}
