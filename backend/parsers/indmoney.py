from models.asset import AssetIn, AssetType, Exchange
from models.holding import HoldingIn
from parsers._io import read_table, to_float

COLUMN_MAP = {
    "symbol":        "Symbol",
    "name":          "Instrument Name",
    "asset_type":    "Asset Type",
    "exchange":      "Exchange",
    "quantity":      "Quantity",
    "avg_cost":      "Avg. Cost Price",
    "current_price": "CMP",
    "current_value": "Current Value",
    "gain_loss":     "P&L",
}

ASSET_TYPE_MAP: dict[str, AssetType] = {
    "stock": "stock", "equity": "stock",
    "mf": "mf", "mutual fund": "mf",
    "etf": "etf",
}

EXCHANGE_MAP: dict[str, Exchange] = {
    "nse": "NSE", "bse": "BSE", "nasdaq": "NASDAQ", "nyse": "NYSE",
}

def parse(content: bytes) -> tuple[list[AssetIn], list[HoldingIn], list, dict]:
    df = read_table(content, list(COLUMN_MAP.values()))
    df = df.rename(columns={v: k for k, v in COLUMN_MAP.items()})

    assets, holdings = [], []
    for _, row in df.iterrows():
        symbol = str(row.get("symbol", "")).strip().upper()
        qty, avg = to_float(row.get("quantity")), to_float(row.get("avg_cost"))
        if not symbol or qty is None or avg is None:
            continue
        assets.append(AssetIn(
            symbol=symbol, name=str(row.get("name", symbol)).strip(),
            asset_type=ASSET_TYPE_MAP.get(str(row.get("asset_type", "stock")).strip().lower(), "stock"),
            exchange=EXCHANGE_MAP.get(str(row.get("exchange", "NSE")).strip().lower(), "OTHER"),
            currency="INR"))
        holdings.append(HoldingIn(symbol=symbol, quantity=qty, avg_cost=avg,
                                  current_price=to_float(row.get("current_price")),
                                  current_value=to_float(row.get("current_value")),
                                  gain_loss=to_float(row.get("gain_loss"))))
    return assets, holdings, [], {"xirr": None}
