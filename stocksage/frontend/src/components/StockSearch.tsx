'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

// hardcoded for now — could fetch from an API later
const POPULAR = ['TCS', 'RELIANCE', 'INFY', 'HDFCBANK', 'ITC', 'WIPRO', 'BHARTIARTL', 'SBIN'];

export default function StockSearch() {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const matches = q.length > 0
    ? POPULAR.filter(s => s.toLowerCase().includes(q.toLowerCase()))
    : [];

  function go(ticker?: string) {
    const val = (ticker || q).trim().toUpperCase();
    if (!val) return;
    router.push(`/stock/${val}`);
    setQ('');
    setOpen(false);
  }

  return (
    <div className="relative w-full max-w-md mx-auto">
      <form onSubmit={e => { e.preventDefault(); go(); }} className="flex">
        <input
          type="text"
          value={q}
          onChange={e => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="Enter ticker (TCS, RELIANCE, INFY...)"
          className="flex-1 px-4 py-3 rounded-l-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button type="submit" className="px-6 py-3 bg-indigo-600 text-white rounded-r-lg hover:bg-indigo-700 font-medium">
          Go
        </button>
      </form>
      {open && matches.length > 0 && (
        <ul className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg">
          {matches.map(s => (
            <li key={s}>
              <button
                type="button"
                onClick={() => go(s)}
                className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-900 dark:text-white"
              >
                {s}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
