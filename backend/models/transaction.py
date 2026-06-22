from pydantic import BaseModel
from typing import Literal
from datetime import date

class TransactionIn(BaseModel):
    symbol: str
    type: Literal["buy", "sell"]
    quantity: float
    price: float
    date: date
