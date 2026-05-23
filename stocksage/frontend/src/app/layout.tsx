import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'StockSage — Indian Stock Analysis',
  description: 'Understand Indian stocks in plain English. Educational tool, not SEBI-registered.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-gray-50 dark:bg-gray-900 min-h-screen`}>
        <Navbar />
        <main className="pb-8">{children}</main>
      </body>
    </html>
  );
}
