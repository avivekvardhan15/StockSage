const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`${res.status}`);
  return res.json();
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${res.status}`);
  return res.json();
}

// --- Types matching backend responses ---

interface StockInfoRaw {
  ticker: string;
  name: string;
  sector: string | null;
  industry: string | null;
  market_cap: number | null;
  current_price: number | null;
  pe_ratio: number | null;
  pb_ratio: number | null;
  dividend_yield: number | null;
  fifty_two_week_high: number | null;
  fifty_two_week_low: number | null;
  book_value: number | null;
  roe: number | null;
  debt_to_equity: number | null;
  promoter_holding: number | null;
}

interface PatternRaw {
  pattern_name: string;
  description: string;
  severity: 'positive' | 'warning' | 'critical';
}

// --- Public types used by components ---

export interface StockOverview {
  name: string;
  ticker: string;
  price: number | null;
  pe: number | null;
  roe: number | null;
  debtEquity: number | null;
  marketCap: number | null;
  dividendYield: number | null;
  fiftyTwoWeekHigh: number | null;
  fiftyTwoWeekLow: number | null;
  sector: string | null;
  industry: string | null;
}

export interface StockNarrative {
  narrative: string;
}

export interface StockPattern {
  name: string;
  description: string;
  severity: 'positive' | 'warning' | 'critical';
}

export interface Holding {
  ticker: string;
  weight: number;
}

export interface PortfolioAnalysis {
  sectors: { name: string; weight: number }[];
  warnings: string[];
  narrative: string;
}

export interface ComparisonData {
  stocks: StockOverview[];
  narrative: string;
}

export interface MarketPulse {
  sectors: { name: string; lastClose: number; change: number }[];
}

// --- API calls ---

export async function fetchStockOverview(ticker: string): Promise<StockOverview> {
  const data = await get<{ info: StockInfoRaw }>(`/api/stocks/${ticker}/overview`);
  const i = data.info;
  return {
    name: i.name, ticker: i.ticker,
    price: i.current_price, pe: i.pe_ratio, roe: i.roe,
    debtEquity: i.debt_to_equity, marketCap: i.market_cap,
    dividendYield: i.dividend_yield,
    fiftyTwoWeekHigh: i.fifty_two_week_high,
    fiftyTwoWeekLow: i.fifty_two_week_low,
    sector: i.sector, industry: i.industry,
  };
}

export async function fetchStockNarrative(ticker: string): Promise<StockNarrative> {
  const data = await get<{ narrative: string }>(`/api/stocks/${ticker}/narrative`);
  return { narrative: data.narrative };
}

export async function fetchStockPatterns(ticker: string): Promise<StockPattern[]> {
  const data = await get<{ patterns: PatternRaw[] }>(`/api/stocks/${ticker}/patterns`);
  return data.patterns.map(p => ({
    name: p.pattern_name,
    description: p.description,
    severity: p.severity,
  }));
}

export async function fetchComparison(tickers: string[]): Promise<ComparisonData> {
  const data = await get<{ stocks: StockInfoRaw[]; narrative: string }>(
    `/api/stocks/compare?tickers=${tickers.join(',')}`
  );
  return {
    stocks: data.stocks.map(i => ({
      name: i.name, ticker: i.ticker,
      price: i.current_price, pe: i.pe_ratio, roe: i.roe,
      debtEquity: i.debt_to_equity, marketCap: i.market_cap,
      dividendYield: i.dividend_yield,
      fiftyTwoWeekHigh: i.fifty_two_week_high,
      fiftyTwoWeekLow: i.fifty_two_week_low,
      sector: i.sector, industry: i.industry,
    })),
    narrative: data.narrative,
  };
}

export async function fetchPortfolioXray(holdings: Holding[]): Promise<PortfolioAnalysis> {
  const data = await post<{
    sector_breakdown: Record<string, number>;
    risk_factors: string[];
    narrative: string;
  }>('/api/portfolio/xray', { holdings });

  return {
    sectors: Object.entries(data.sector_breakdown).map(([name, weight]) => ({ name, weight })),
    warnings: data.risk_factors,
    narrative: data.narrative,
  };
}

export async function fetchMarketPulse(): Promise<MarketPulse> {
  const data = await get<{
    sectors: { sector: string; last_close: number; day_change_pct: number }[];
  }>('/api/market/sector-pulse');

  return {
    sectors: data.sectors.map(s => ({
      name: s.sector,
      lastClose: s.last_close,
      change: s.day_change_pct,
    })),
  };
}
