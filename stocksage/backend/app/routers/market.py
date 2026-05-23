from fastapi import APIRouter, HTTPException
import yfinance as yf
from app.services import cache

router = APIRouter(prefix="/api/market", tags=["market"])

# Nifty sector indices
SECTORS = {
    "IT": "^CNXIT",
    "Bank": "^NSEBANK",
    "Pharma": "^CNXPHARMA",
    "Auto": "^CNXAUTO",
    "FMCG": "^CNXFMCG",
    "Metal": "^CNXMETAL",
    "Realty": "^CNXREALTY",
    "Energy": "^CNXENERGY",
}


@router.get("/sector-pulse")
async def sector_pulse():
    cached = cache.get("sectors")
    if cached:
        return cached

    sectors = []
    for name, symbol in SECTORS.items():
        try:
            hist = yf.Ticker(symbol).history(period="5d")
            if hist.empty or len(hist) < 2:
                continue
            close = hist["Close"].iloc[-1]
            prev = hist["Close"].iloc[-2]
            pct = ((close - prev) / prev) * 100
            sectors.append({
                "sector": name,
                "symbol": symbol,
                "last_close": round(close, 2),
                "day_change_pct": round(pct, 2),
            })
        except Exception:
            continue  # skip if yahoo is flaky for this one

    result = {"sectors": sectors}
    cache.set("sectors", result, ttl_seconds=900)  # 15 min cache
    return result


@router.get("/fii-dii")
async def fii_dii():
    # placeholder — would need to scrape NSDL/BSE for real data
    return {
        "message": "Not implemented yet. Needs NSDL/BSE scraping.",
        "fii": None,
        "dii": None,
    }
