import yfinance as yf
from app.services import cache


def _nse_ticker(ticker: str) -> str:
    """Append .NS if user didn't specify exchange"""
    ticker = ticker.upper().strip()
    if not ticker.endswith(".NS") and not ticker.endswith(".BO"):
        ticker += ".NS"
    return ticker


def get_stock_info(ticker: str) -> dict:
    ticker = _nse_ticker(ticker)
    cached = cache.get(f"info:{ticker}")
    if cached:
        return cached

    stock = yf.Ticker(ticker)
    info = stock.info or {}

    result = {
        "ticker": ticker,
        "name": info.get("longName") or info.get("shortName", ticker),
        "sector": info.get("sector"),
        "industry": info.get("industry"),
        "market_cap": info.get("marketCap"),
        "current_price": info.get("currentPrice"),
        "pe_ratio": info.get("trailingPE"),
        "pb_ratio": info.get("priceToBook"),
        "dividend_yield": info.get("dividendYield"),
        "fifty_two_week_high": info.get("fiftyTwoWeekHigh"),
        "fifty_two_week_low": info.get("fiftyTwoWeekLow"),
        "book_value": info.get("bookValue"),
        "roe": info.get("returnOnEquity"),
        "debt_to_equity": info.get("debtToEquity"),
        "promoter_holding": info.get("heldPercentInsiders"),
    }
    cache.set(f"info:{ticker}", result)
    return result


def get_financials(ticker: str) -> dict:
    ticker = _nse_ticker(ticker)
    cached = cache.get(f"fin:{ticker}")
    if cached:
        return cached

    stock = yf.Ticker(ticker)

    def _to_dict(df):
        if df is None or df.empty:
            return {}
        out = {}
        for col, col_data in df.items():
            out[str(col.date())] = {idx: val for idx, val in col_data.items()}
        return out

    result = {
        "quarterly": _to_dict(stock.quarterly_financials),
        "annual": _to_dict(stock.financials),
        "balance_sheet": _to_dict(stock.balance_sheet),
    }
    cache.set(f"fin:{ticker}", result, ttl_seconds=21600)  # 6hrs — financials don't change often
    return result


def get_peer_comparison(tickers: list[str]) -> list[dict]:
    return [get_stock_info(t) for t in tickers]
