from fastapi import APIRouter
from services.portfolio_service import get_holdings, get_summary
from services.market_service import refresh_prices

router = APIRouter()

@router.get("/holdings")
def holdings():
    return get_holdings()

@router.get("/summary")
def summary():
    return get_summary()

@router.post("/refresh")
def refresh():
    return refresh_prices()
