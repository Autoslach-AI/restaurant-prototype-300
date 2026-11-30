import type { ReactNode } from 'react';
import { Inter } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-site-sans',
});

export const metadata = {
  title: 'Site',
  description: 'Site public',
};

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${inter.variable} min-h-screen bg-black text-white font-sans antialiased selection:bg-white selection:text-black`}
    >
      {children}
    </div>
  );
}
