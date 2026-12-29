export default function EvenementNav() {
  return (
    <nav
      aria-label="Navigation principale"
      className="fixed top-3 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-4 sm:gap-6 rounded-full bg-[rgba(13,11,9,0.72)] border border-[rgba(247,241,232,0.16)] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] whitespace-nowrap"
    >
      <a
        href="/"
        className="text-[#F7F1E8]/80 hover:text-[#F7F1E8] transition-colors"
      >
        Accueil
      </a>
      <span
        aria-current="page"
        className="text-[#e2764a] underline underline-offset-4 decoration-[#e2764a]"
      >
        Événement
      </span>
      <a
        href="/plateforme?vue=dashboard"
        className="text-[#F7F1E8]/80 hover:text-[#F7F1E8] transition-colors"
      >
        Dashboard
      </a>
    </nav>
  );
}
