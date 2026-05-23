import StockSearch from '@/components/StockSearch';
import Disclaimer from '@/components/Disclaimer';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-3.5rem)]">
      <div className="text-center px-4 max-w-2xl">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-3">
          StockSage
        </h1>
        <p className="text-lg text-indigo-600 dark:text-indigo-400 mb-1">
          Indian stocks explained in plain English
        </p>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-8">
          Powered by live data + AI. Free. No advice, just facts.
        </p>
        <StockSearch />
      </div>
      <div className="absolute bottom-0 w-full">
        <Disclaimer />
      </div>
    </div>
  );
}
