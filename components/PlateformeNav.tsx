'use client';

import { ShoppingBag, LayoutDashboard } from 'lucide-react';

interface PlateformeNavProps {
  viewMode: 'client' | 'merchant';
  setViewMode: (mode: 'client' | 'merchant') => void;
}

export default function PlateformeNav({
  viewMode,
  setViewMode,
}: PlateformeNavProps) {
  return (
    <header className="sticky top-0 z-40 w-full bg-[#FAF7F2] border-b border-[#E5DCD0]">
      <nav
        aria-label="Navigation principale"
        className="flex items-center h-12 gap-4 sm:gap-6 px-4 sm:px-6 lg:px-8 whitespace-nowrap overflow-x-auto"
      >
        <a
          href="/landing/index.html#accueil"
          className="text-xs font-bold text-[#6B6259] hover:text-[#241F1B] transition-colors shrink-0"
        >
          Accueil
        </a>
        <a
          href="/evenement"
          className="text-xs font-bold text-[#6B6259] hover:text-[#241F1B] transition-colors shrink-0"
        >
          Événement
        </a>
        <div aria-hidden="true" className="h-4 w-px bg-[#E5DCD0] shrink-0" />
        <div className="flex items-center bg-[#F4EFE6] p-1 rounded-2xl border border-[#E5DCD0] shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('client')}
            aria-current={viewMode === 'client' ? 'true' : undefined}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              viewMode === 'client'
                ? 'bg-white text-[#B5451B] shadow-sm'
                : 'text-[#6B6259] hover:text-[#241F1B]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
            <span>Boutique</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('merchant')}
            aria-current={viewMode === 'merchant' ? 'true' : undefined}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              viewMode === 'merchant'
                ? 'bg-[#1B4B4A] text-white shadow-sm'
                : 'text-[#6B6259] hover:text-[#241F1B]'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
            <span>Dashboard</span>
          </button>
        </div>
      </nav>
    </header>
  );
}
