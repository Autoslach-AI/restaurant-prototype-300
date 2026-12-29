'use client';

import React, { useSyncExternalStore } from 'react';
import EvenementNav from '@/components/EvenementNav';
import ScrollFilm from '@/components/ScrollFilm/ScrollFilm';

const emptySubscribe = () => () => {};

export default function EvenementPage() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!mounted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-emerald-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] font-sans antialiased text-[var(--color-text)] selection:bg-[var(--color-accent-primary)] selection:text-white">
      <EvenementNav />
      <ScrollFilm />
    </div>
  );
}
