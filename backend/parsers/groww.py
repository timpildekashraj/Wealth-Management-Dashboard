from models.asset import AssetIn
from models.holding import HoldingIn
from parsers._io import read_table, to_float, find_value

STOCK_MAP = {
    "symbol":        "ISIN",
    "name":          "Stock Name",
    "quantity":      "Quantity",
    "avg_cost":      "Average buy price",
    "current_price": "Closing price",
    "current_value": "Closing value",
    "gain_loss":     "Unrealised P&L",
}

MF_MAP = {
    "name":          "Scheme Name",
    "amc":           "AMC",
    "category":      "Category",
    "sub_category":  "Sub-category",
    "units":         "Units",
    "invested":      "Invested Value",
    "current_value": "Current Value",
    "gain_loss":     "Returns",
}

def parse(content: bytes) -> tuple[list[AssetIn], list[HoldingIn], list, dict]:
    df = read_table(content, list(STOCK_MAP.values()) + list(MF_MAP.values()))
    cols = set(df.columns)
    if MF_MAP["name"] in cols:
        return _parse_mf(content, df)
    return _parse_stocks(df)

def _parse_stocks(df) -> tuple[list, list, list, dict]:
    df = df.rename(columns={v: k for k, v in STOCK_MAP.items()})
    assets, holdings = [], []
    for _, row in df.iterrows():
        symbol = str(row.get("symbol", "")).strip().upper()
        qty, avg = to_float(row.get("quantity")), to_float(row.get("avg_cost"))
        if not symbol or qty is None or avg is None:
            continue
        assets.append(AssetIn(symbol=symbol, name=str(row.get("name", symbol)).strip(),
                              asset_type="stock", exchange="NSE", currency="INR"))
        holdings.append(HoldingIn(symbol=symbol, quantity=qty, avg_cost=avg,
                                  current_price=to_float(row.get("current_price")),
                                  current_value=to_float(row.get("current_value")),
                                  gain_loss=to_float(row.get("gain_loss"))))
    return assets, holdings, [], {"xirr": None}

def _parse_mf(content: bytes, df) -> tuple[list, list, list, dict]:
    df = df.rename(columns={v: k for k, v in MF_MAP.items()})
    assets, holdings = [], []
    for _, row in df.iterrows():
        name = str(row.get("name", "")).strip()
        units = to_float(row.get("units"))
        invested = to_float(row.get("invested"))
        current = to_float(row.get("current_value"))
        if not name or not units or invested is None:
            continue
        assets.append(AssetIn(symbol=name, name=name, asset_type="mf", exchange=None,
                              category=str(row.get("category", "")).strip() or None,
                              sub_category=str(row.get("sub_category", "")).strip() or None,
                              amc=str(row.get("amc", "")).strip() or None, currency="INR"))
        holdings.append(HoldingIn(symbol=name, quantity=units, avg_cost=invested / units,
                                  current_price=(current / units) if current else None,
                                  current_value=current, gain_loss=to_float(row.get("gain_loss"))))
    return assets, holdings, [], {"xirr": find_value(content, "XIRR")}
