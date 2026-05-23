from fastapi import APIRouter, HTTPException, Query
from app.services import stock_data, pattern_detector, ai_narrator

router = APIRouter(prefix="/api/stocks", tags=["stocks"])


@router.get("/{ticker}/overview")
async def stock_overview(ticker: str):
    try:
        info = stock_data.get_stock_info(ticker)
        financials = stock_data.get_financials(ticker)
        return {
            "info": info,
            "financials_summary": {k: len(v) for k, v in financials.items()},
        }
    except Exception as e:
        raise HTTPException(500, str(e))


@router.get("/{ticker}/narrative")
async def stock_narrative(ticker: str):
    try:
        info = stock_data.get_stock_info(ticker)
        financials = stock_data.get_financials(ticker)
        patterns = pattern_detector.detect_all_patterns(financials)
        narrative = await ai_narrator.generate_stock_narrative(info, patterns)
        return {"ticker": ticker, "narrative": narrative, "patterns": patterns}
    except Exception as e:
        raise HTTPException(500, str(e))


@router.get("/{ticker}/patterns")
async def stock_patterns(ticker: str):
    """Pattern detection without AI — just math on the financials."""
    try:
        financials = stock_data.get_financials(ticker)
        patterns = pattern_detector.detect_all_patterns(financials)
        return {"ticker": ticker, "patterns": patterns}
    except Exception as e:
        raise HTTPException(500, str(e))


@router.get("/compare")
async def compare_stocks(tickers: str = Query(..., description="Comma-separated, e.g. TCS,INFY")):
    ticker_list = [t.strip() for t in tickers.split(",") if t.strip()]
    if len(ticker_list) < 2:
        raise HTTPException(400, "Need at least 2 tickers to compare")
    try:
        stocks = stock_data.get_peer_comparison(ticker_list)
        narrative = await ai_narrator.generate_comparison_narrative(stocks)
        return {"stocks": stocks, "narrative": narrative}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, str(e))
