'use client';

import { useState } from 'react';
import Disclaimer from '@/components/Disclaimer';
import { fetchPortfolioXray, Holding, PortfolioAnalysis } from '@/lib/api';

export default function PortfolioPage() {
  const [holdings, setHoldings] = useState<Holding[]>([{ ticker: '', weight: 0 }]);
  const [result, setResult] = useState<PortfolioAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  function update(idx: number, field: keyof Holding, val: string) {
    const copy = [...holdings];
    copy[idx] = { ...copy[idx], [field]: field === 'weight' ? Number(val) : val.toUpperCase() };
    setHoldings(copy);
  }

  async function analyze() {
    const valid = holdings.filter(h => h.ticker && h.weight > 0);
    if (!valid.length) return;
    setLoading(true);
    setErr('');
    try {
      setResult(await fetchPortfolioXray(valid));
    } catch (e) {
      setErr('Something went wrong. Make sure all tickers are valid NSE symbols.');
      setResult(null);
    }
    setLoading(false);
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Portfolio X-Ray</h1>
      <p className="text-sm text-gray-500 mb-6">Enter your holdings to check sector concentration and risk.</p>

      <div className="space-y-2 mb-4">
        {holdings.map((h, i) => (
          <div key={i} className="flex gap-2">
            <input
              placeholder="Ticker"
              value={h.ticker}
              onChange={e => update(i, 'ticker', e.target.value)}
              className="flex-1 px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
            />
            <input
              type="number"
              placeholder="%"
              value={h.weight || ''}
              onChange={e => update(i, 'weight', e.target.value)}
              className="w-24 px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
            />
          </div>
        ))}
      </div>

      <div className="flex gap-3 mb-6">
        <button
          onClick={() => setHoldings([...holdings, { ticker: '', weight: 0 }])}
          className="px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
        >
          + Add
        </button>
        <button
          onClick={analyze}
          disabled={loading}
          className="px-4 py-1.5 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? 'Working...' : 'Analyze'}
        </button>
      </div>

      {err && <p className="text-red-500 text-sm mb-4">{err}</p>}

      {result && (
        <div className="space-y-6">
          <div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-2">Sectors</h2>
            <div className="space-y-1.5">
              {result.sectors.map(s => (
                <div key={s.name} className="flex items-center gap-2">
                  <span className="text-sm text-gray-600 dark:text-gray-300 w-28 truncate">{s.name}</span>
                  <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                    <div className="bg-indigo-500 h-3 rounded-full" style={{ width: `${Math.min(s.weight, 100)}%` }} />
                  </div>
                  <span className="text-xs text-gray-500 w-10 text-right">{s.weight.toFixed(0)}%</span>
                </div>
              ))}
            </div>
          </div>

          {result.warnings.length > 0 && (
            <div>
              <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-1">Warnings</h2>
              {result.warnings.map((w, i) => (
                <p key={i} className="text-sm text-yellow-600 dark:text-yellow-400">- {w}</p>
              ))}
            </div>
          )}

          <div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-1">Analysis</h2>
            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line">{result.narrative}</p>
          </div>
        </div>
      )}

      <Disclaimer />
    </div>
  );
}
