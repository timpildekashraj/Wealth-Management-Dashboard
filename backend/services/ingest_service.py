from typing import Literal
from repositories import asset_repo, holding_repo, transaction_repo, portfolio_repo
from parsers import groww, indmoney

def ingest(source: Literal["groww", "indmoney"], content: bytes) -> dict:
    parser = groww if source == "groww" else indmoney
    assets, holdings, transactions, meta = parser.parse(content)

    portfolio_id = portfolio_repo.create(source)

    symbol_to_asset_id: dict[str, str] = {}
    for asset in assets:
        asset_id = asset_repo.upsert(asset)
        symbol_to_asset_id[asset.symbol] = asset_id

    holding_rows = [
        {**h.model_dump(exclude={"symbol"}), "portfolio_id": portfolio_id, "asset_id": symbol_to_asset_id[h.symbol]}
        for h in holdings
    ]
    holding_repo.bulk_upsert(holding_rows)

    tx_rows = [
        {**t.model_dump(exclude={"symbol"}), "portfolio_id": portfolio_id, "asset_id": symbol_to_asset_id[t.symbol]}
        for t in transactions
    ]
    transaction_repo.bulk_insert(tx_rows)

    total_invested = sum(h.avg_cost * h.quantity for h in holdings)
    total_current = sum(h.current_value or 0 for h in holdings)
    portfolio_repo.upsert_summary(portfolio_id, total_invested, total_current, meta.get("xirr"))

    return {"portfolio_id": portfolio_id, "holdings": len(holdings), "transactions": len(transactions)}
