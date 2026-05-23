'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import MetricCard from '@/components/MetricCard';
import PatternBadge from '@/components/PatternBadge';
import Disclaimer from '@/components/Disclaimer';
import { fetchStockOverview, fetchStockNarrative, fetchStockPatterns, StockOverview, StockNarrative, StockPattern } from '@/lib/api';

type Tab = 'overview' | 'analysis' | 'patterns';

export default function StockPage() {
  const { ticker } = useParams<{ ticker: string }>();
  const [tab, setTab] = useState<Tab>('overview');
  const [overview, setOverview] = useState<StockOverview | null>(null);
  const [narrative, setNarrative] = useState<StockNarrative | null>(null);
  const [patterns, setPatterns] = useState<StockPattern[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    // fire all three in parallel, don't block on any single one failing
    Promise.allSettled([
      fetchStockOverview(ticker).then(setOverview),
      fetchStockNarrative(ticker).then(setNarrative),
      fetchStockPatterns(ticker).then(setPatterns),
    ]).finally(() => setLoading(false));
  }, [ticker]);

  const TABS: { key: Tab; label: string }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'analysis', label: 'AI Analysis' },
    { key: 'patterns', label: 'Patterns' },
  ];

  function fmt(n: number | null, suffix = '') {
    if (n == null) return 'N/A';
    return n.toLocaleString('en-IN') + suffix;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          {overview?.name || ticker.toUpperCase()}
        </h1>
        {overview?.price != null && (
          <p className="text-lg mt-1 text-gray-900 dark:text-white font-medium">
            ₹{fmt(overview.price)}
          </p>
        )}
        {overview?.sector && (
          <p className="text-sm text-gray-500 mt-0.5">
            {overview.sector}{overview.industry && ` · ${overview.industry}`}
          </p>
        )}
      </div>

      {/* tabs */}
      <div className="flex gap-1 border-b border-gray-200 dark:border-gray-700 mb-6">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === t.key
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <>
          {tab === 'overview' && overview && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <MetricCard label="P/E Ratio" value={overview.pe != null ? overview.pe.toFixed(1) : 'N/A'} />
              <MetricCard label="ROE" value={overview.roe != null ? `${(overview.roe * 100).toFixed(1)}%` : 'N/A'} />
              <MetricCard label="Debt/Equity" value={overview.debtEquity != null ? overview.debtEquity.toFixed(1) : 'N/A'} />
              <MetricCard label="Market Cap" value={overview.marketCap != null ? `₹${(overview.marketCap / 1e7).toFixed(0)} Cr` : 'N/A'} />
              <MetricCard label="52W High" value={overview.fiftyTwoWeekHigh != null ? `₹${fmt(overview.fiftyTwoWeekHigh)}` : 'N/A'} />
              <MetricCard label="52W Low" value={overview.fiftyTwoWeekLow != null ? `₹${fmt(overview.fiftyTwoWeekLow)}` : 'N/A'} />
              <MetricCard label="Div. Yield" value={overview.dividendYield != null ? `${(overview.dividendYield * 100).toFixed(2)}%` : 'N/A'} />
              <MetricCard label="Price" value={overview.price != null ? `₹${fmt(overview.price)}` : 'N/A'} />
            </div>
          )}

          {tab === 'analysis' && (
            <div className="prose dark:prose-invert max-w-none">
              {narrative ? (
                <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line leading-relaxed">
                  {narrative.narrative}
                </p>
              ) : (
                <p className="text-gray-500">
                  Couldn&apos;t load analysis. Check if the backend is running and GEMINI_API_KEY is set.
                </p>
              )}
            </div>
          )}

          {tab === 'patterns' && (
            <div className="space-y-3">
              {patterns.length > 0 ? patterns.map((p, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                  <PatternBadge name={p.name} severity={p.severity} />
                  <span className="text-sm text-gray-600 dark:text-gray-300">{p.description}</span>
                </div>
              )) : (
                <p className="text-gray-500">No patterns detected. This can happen if there isn&apos;t enough quarterly data.</p>
              )}
            </div>
          )}
        </>
      )}

      <Disclaimer />
    </div>
  );
}
