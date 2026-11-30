'use client';

import { useState, useEffect } from 'react';
import { getStore } from '@/lib/store';
import type { Business } from '@/lib/types';
import SiteHero from '@/components/site/SiteHero';

export default function SitePage() {
  const store = getStore();
  const [business, setBusiness] = useState<Business | null>(() => store.getActiveBusiness());

  useEffect(() => {
    // Initial sync
    setBusiness(store.getActiveBusiness());

    const unsubscribe = store.subscribe(() => {
      setBusiness(store.getActiveBusiness());
    });
    return unsubscribe;
  }, [store]);

  if (!business) {
    return (
      <main className="flex min-h-[100svh] items-center justify-center bg-black p-6 text-zinc-400">
        <p>Commerce introuvable</p>
      </main>
    );
  }

  return (
    <main className="bg-black text-white">
      <SiteHero business={business} />
      {/* 100vh block to test scroll transition */}
      <div className="h-[100vh] bg-black" aria-hidden="true" />
    </main>
  );
}
