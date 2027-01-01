export default function PageLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen bg-[#0d0b09] flex flex-col items-center justify-center gap-4"
    >
      <div className="relative w-14 h-14 flex items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border-2 border-[rgba(247,241,232,0.14)] border-t-[#e2764a] animate-spin motion-reduce:animate-none"
        />
        <svg
          width="28"
          height="28"
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
          className="relative"
        >
          <circle cx="14" cy="14" r="11" stroke="#F7F1E8" strokeWidth="1.6" />
          <circle cx="14" cy="14" r="3.5" fill="#e2764a" />
        </svg>
      </div>
      <div className="flex flex-col items-center gap-1">
        <p className="text-[#F7F1E8] font-semibold">Staffing Agency</p>
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#F7F1E8]/60">
          Chargement
        </p>
      </div>
    </div>
  );
}
