from fastapi import APIRouter
from services.insights_service import get_insights
from services.portfolio_service import get_holdings

router = APIRouter()

@router.get("/")
def insights():
    holdings = get_holdings()
    return get_insights(holdings)
