# StockSage

A tool I built to understand Indian stocks better. It pulls live data from NSE/BSE via Yahoo Finance and uses Gemini to explain what the numbers actually mean in plain English — something I couldn't find for free anywhere else.

**Not financial advice.** I'm not SEBI-registered. This is purely educational.

## Screenshots

**AI Analysis** — Gemini explains Reliance's financials in plain English:

![AI Analysis](screenshots/ai-analysis.png)

**Pattern Detection** — flags trends automatically (no AI needed):

![Patterns](screenshots/patterns.png)

**Market Pulse** — sector performance at a glance:

![Market Pulse](screenshots/market-pulse.png)

**Portfolio X-Ray** — concentration analysis with risk warnings:

![Portfolio X-Ray](screenshots/portfolio-xray.png)

## Why I built this

Every stock screener (Screener.in, Trendlyne) throws numbers at you — P/E, ROCE, D/E — but never explains what they mean *together* for a specific company. ChatGPT can explain concepts but doesn't have live data. I wanted both: live data + simple explanations.

## What it does

- **Stock analysis** — enter any NSE ticker, get a plain-English breakdown of the company's financials
- **Pattern detection** — automatically flags margin declines, revenue deceleration, rising debt (pure Python, no AI needed for this part)
- **Portfolio X-Ray** — add your holdings, see if you're too concentrated in one sector
- **Stock comparison** — compare 2+ stocks side by side with commentary
- **Market pulse** — sector-wise performance at a glance

## Tech stack

- **Frontend:** Next.js 16, TypeScript, Tailwind CSS
- **Backend:** FastAPI (Python), async
- **AI:** Google Gemini 2.5 Flash (free tier — 1500 req/day)
- **Data:** yfinance (no API key needed)
- **Cache:** In-memory with TTL (keeps things fast, avoids hammering Yahoo)

## Running locally

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# add your Gemini key to .env (get one free at https://aistudio.google.com/apikey)
uvicorn app.main:app --reload
```

Runs on http://localhost:8000. Hit `/docs` for the Swagger UI.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs on http://localhost:3000.

## API

| Endpoint | What it does |
|----------|-------------|
| `GET /api/stocks/{ticker}/overview` | Basic financials |
| `GET /api/stocks/{ticker}/narrative` | Plain-English explanation (via Gemini) |
| `GET /api/stocks/{ticker}/patterns` | Detected trends (no AI) |
| `GET /api/stocks/compare?tickers=TCS,INFY` | Side-by-side |
| `POST /api/portfolio/xray` | Portfolio analysis |
| `GET /api/market/sector-pulse` | Sector performance |

## How the pattern detection works

No AI involved here — just math on quarterly financials:

1. **Margin trend** — computes net margin per quarter, checks if 3+ consecutive quarters are declining/improving
2. **Revenue growth** — calculates QoQ growth rates, flags acceleration or deceleration
3. **Debt trend** — compares total debt across balance sheets, flags >15% increase or >15% decrease

These run fast (no API call) and give you something useful even if the Gemini quota is exhausted.

## Costs

$0. Gemini free tier, yfinance is free, everything runs locally.

## Known limitations

- yfinance occasionally returns stale data for less liquid stocks
- Gemini free tier has rate limits (15/min, 1500/day) — if you hit them, patterns still work but narratives won't load
- FII/DII data is a placeholder (would need NSDL scraping)
- No persistent storage — portfolio entries are gone on page refresh
