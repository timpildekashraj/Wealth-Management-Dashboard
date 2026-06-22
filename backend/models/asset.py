from pydantic import BaseModel
from typing import Literal, Optional

AssetType = Literal["stock", "mf", "etf"]
Exchange = Literal["NSE", "BSE", "NASDAQ", "NYSE", "OTHER"]
Currency = Literal["INR", "USD"]

class AssetIn(BaseModel):
    symbol: str
    name: str
    asset_type: AssetType
    exchange: Optional[Exchange] = None
    category: Optional[str] = None
    sub_category: Optional[str] = None
    amc: Optional[str] = None
    currency: Currency = "INR"
