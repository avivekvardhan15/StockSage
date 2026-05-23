'use client';

import { useEffect, useState } from 'react';
import Disclaimer from '@/components/Disclaimer';
import { fetchMarketPulse, MarketPulse } from '@/lib/api';

export default function MarketPage() {
  const [data, setData] = useState<MarketPulse | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetchMarketPulse().then(setData).catch(() => setFailed(true));
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Market Pulse</h1>

      {failed ? (
        <p className="text-red-500 text-sm">Couldn&apos;t fetch data. Backend might be down.</p>
      ) : !data ? (
        <p className="text-gray-500 text-sm">Loading sectors...</p>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
            {data.sectors.map(s => (
              <div key={s.name} className="p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{s.name}</p>
                <p className={`text-lg font-bold ${s.change >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                  {s.change >= 0 ? '+' : ''}{s.change.toFixed(2)}%
                </p>
                <p className="text-xs text-gray-400">₹{s.lastClose.toLocaleString('en-IN')}</p>
              </div>
            ))}
          </div>

          <div className="p-4 rounded border border-dashed border-gray-300 dark:border-gray-600">
            <p className="text-sm text-gray-500">
              FII/DII flow data isn&apos;t available yet — needs NSDL/BSE scraping which I haven&apos;t built.
            </p>
          </div>
        </>
      )}

      <Disclaimer />
    </div>
  );
}
