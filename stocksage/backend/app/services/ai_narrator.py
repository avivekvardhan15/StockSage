import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

DISCLAIMER = "This is for educational purposes only. Not SEBI-registered investment advice."

_model = genai.GenerativeModel(
    "gemini-2.5-flash",
    system_instruction=(
        "You are a stock data explainer. You ONLY state facts, explain financial data, and describe patterns. "
        "You NEVER recommend buying, selling, or holding any stock. You NEVER give investment advice. "
        "You explain data in simple, plain English that a beginner can understand. "
        f"Always end with: '{DISCLAIMER}'"
    ),
)


async def generate_stock_narrative(stock_data: dict, patterns: list[dict]) -> str:
    prompt = (
        f"Explain this stock's data in plain English:\n\n"
        f"Stock Info: {stock_data}\n\n"
        f"Detected Patterns: {patterns}\n\n"
        f"Keep it under 300 words. Be factual."
    )
    resp = await _model.generate_content_async(prompt)
    return resp.text


async def generate_comparison_narrative(stocks_data: list[dict]) -> str:
    prompt = f"Compare these stocks factually. Only state data differences, no recommendations:\n\n{stocks_data}"
    resp = await _model.generate_content_async(prompt)
    return resp.text


async def generate_portfolio_analysis(holdings: list[dict], sector_breakdown: dict) -> str:
    prompt = (
        f"Analyze this portfolio's concentration and sector exposure. "
        f"Be factual, no recommendations.\n\n"
        f"Holdings: {holdings}\nSectors: {sector_breakdown}"
    )
    resp = await _model.generate_content_async(prompt)
    return resp.text
