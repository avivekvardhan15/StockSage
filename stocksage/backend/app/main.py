from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import stocks, market, portfolio

app = FastAPI(
    title="StockSage API",
    description="Indian stock analysis — educational purposes only",
    version="1.0.0",
)

# TODO: lock down origins before deploying anywhere public
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(stocks.router)
app.include_router(market.router)
app.include_router(portfolio.router)


@app.get("/health")
async def health():
    return {"status": "healthy", "service": "StockSage API"}
