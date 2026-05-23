from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services import stock_data, ai_narrator

router = APIRouter(prefix="/api/portfolio", tags=["portfolio"])


class Holding(BaseModel):
    ticker: str
    weight: float  # percentage, e.g. 30 = 30%


class PortfolioRequest(BaseModel):
    holdings: list[Holding]


@router.post("/xray")
async def portfolio_xray(req: PortfolioRequest):
    if not req.holdings:
        raise HTTPException(400, "Need at least one holding")

    try:
        holdings_data = []
        sectors: dict[str, float] = {}

        for h in req.holdings:
            info = stock_data.get_stock_info(h.ticker)
            sec = info.get("sector") or "Unknown"
            sectors[sec] = sectors.get(sec, 0) + h.weight
            holdings_data.append({**info, "weight": h.weight})

        # figure out risk factors
        risk_factors = []
        top = max(req.holdings, key=lambda x: x.weight)
        if top.weight > 40:
            risk_factors.append(f"High concentration: {top.ticker} is {top.weight}% of portfolio")

        if len(sectors) == 1:
            risk_factors.append("Single sector exposure — zero diversification")

        biggest_sector = max(sectors, key=sectors.get)  # type: ignore
        if sectors[biggest_sector] > 50:
            risk_factors.append(f"{biggest_sector} is {sectors[biggest_sector]:.0f}% — consider diversifying")

        narrative = await ai_narrator.generate_portfolio_analysis(holdings_data, sectors)

        return {
            "holdings": holdings_data,
            "sector_breakdown": sectors,
            "risk_factors": risk_factors,
            "concentration": {"top_holding": top.ticker, "top_holding_weight": top.weight},
            "narrative": narrative,
        }
    except Exception as e:
        raise HTTPException(500, str(e))
