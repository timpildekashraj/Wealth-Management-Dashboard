from pydantic import BaseModel
from typing import Literal, Optional

class PortfolioCreate(BaseModel):
    source: Literal["groww", "indmoney"]

class SummaryOut(BaseModel):
    total_invested: float
    total_current_value: float
    total_gain_loss: float
    total_day_change: float = 0.0
    total_day_change_pct: Optional[float] = None
    holdings_count: int
    xirr: Optional[float] = None
    last_priced_at: Optional[str] = None
    allocation_by_type: dict[str, float]
    allocation_by_exchange: dict[str, float]
    allocation_by_category: dict[str, float]
