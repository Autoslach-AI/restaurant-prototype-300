'use client';

import React, { useSyncExternalStore } from 'react';
import EvenementNav from '@/components/EvenementNav';
import ScrollFilm from '@/components/ScrollFilm/ScrollFilm';
import PageLoader from '@/components/PageLoader';

const emptySubscribe = () => () => {};

export default function EvenementPage() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!mounted) {
    return <PageLoader />;
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] font-sans antialiased text-[var(--color-text)] selection:bg-[var(--color-accent-primary)] selection:text-white">
      <EvenementNav />
      <ScrollFilm />
    </div>
  );
}
