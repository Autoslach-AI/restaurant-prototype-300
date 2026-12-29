'use client';

interface PlateformeNavProps {
  viewMode: 'client' | 'merchant';
  setViewMode: (mode: 'client' | 'merchant') => void;
}

export default function PlateformeNav({
  viewMode,
  setViewMode,
}: PlateformeNavProps) {
  return (
    <div className="sticky top-2 z-40 flex justify-center bg-transparent pointer-events-none px-2">
      <nav
        aria-label="Navigation principale"
        className="pointer-events-auto flex items-center max-w-[calc(100vw-16px)] overflow-x-auto rounded-full bg-[#241F1B] border border-[rgba(247,241,232,0.16)] px-5 py-2.5 gap-4 sm:gap-6 text-[11px] font-semibold uppercase tracking-[0.18em] whitespace-nowrap max-[400px]:px-3 max-[400px]:gap-2.5 max-[400px]:text-[10px] max-[400px]:tracking-[0.05em]"
      >
        <a
          href="/landing/index.html#accueil"
          className="text-[#F7F1E8]/80 hover:text-[#F7F1E8] transition-colors shrink-0"
        >
          Accueil
        </a>
        <a
          href="/evenement"
          className="text-[#F7F1E8]/80 hover:text-[#F7F1E8] transition-colors shrink-0"
        >
          Événement
        </a>
        <button
          type="button"
          onClick={() => setViewMode('client')}
          aria-current={viewMode === 'client' ? 'true' : undefined}
          className={`cursor-pointer transition-colors shrink-0 ${
            viewMode === 'client'
              ? 'text-[#e2764a] underline underline-offset-4'
              : 'text-[#F7F1E8]/80 hover:text-[#F7F1E8]'
          }`}
        >
          Boutique
        </button>
        <button
          type="button"
          onClick={() => setViewMode('merchant')}
          aria-current={viewMode === 'merchant' ? 'true' : undefined}
          className={`cursor-pointer transition-colors shrink-0 ${
            viewMode === 'merchant'
              ? 'text-[#e2764a] underline underline-offset-4'
              : 'text-[#F7F1E8]/80 hover:text-[#F7F1E8]'
          }`}
        >
          Dashboard
        </button>
      </nav>
    </div>
  );
}
