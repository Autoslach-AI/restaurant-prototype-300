'use client';

import React, { useState, useEffect, useSyncExternalStore } from 'react';
import { getStore } from '@/lib/store';
import Navbar from '@/components/Navbar';
import ScrollFilm from '@/components/ScrollFilm/ScrollFilm';

const emptySubscribe = () => () => {};

export default function EvenementPage() {
  const store = getStore();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  // Subscribe to store updates using React 19 pattern
  const [, setTick] = useState(0);

  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      setTick((prev) => prev + 1);
    });
    return unsubscribe;
  }, [store]);

  const activeBusiness = store.getActiveBusiness();
  const businesses = store.businesses;
  const cart = store.cart;

  const [viewMode, setViewMode] = useState<'client' | 'merchant'>('client');
  const [searchQuery, setSearchQuery] = useState('');

  const handleSelectBusiness = (bizId: string) => {
    store.setActiveBusiness(bizId);
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-emerald-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] font-sans antialiased text-[var(--color-text)] selection:bg-[var(--color-accent-primary)] selection:text-white">
      {/* Global Navbar */}
      <Navbar
        viewMode={viewMode}
        setViewMode={setViewMode}
        activeBusiness={activeBusiness}
        businesses={businesses}
        onSelectBusiness={handleSelectBusiness}
        cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
        onOpenCart={() => {}}
        onResetData={() => {}}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        isRefreshing={false}
      />

      <ScrollFilm />
    </div>
  );
}
