/**
 * Navbar — sticky glass header. Server component, zero client JS:
 * position:sticky + backdrop-blur does all the work, and anchor links scroll
 * natively (sections carry scroll-mt-* to clear this bar's height).
 */
const LINKS = [
  { href: "#why", label: "Why local-first" },
  { href: "#benchmarks", label: "Benchmarks" },
] as const;

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-ground/80 backdrop-blur-md">
      <nav
        aria-label="Main"
        className="container-page flex h-16 items-center justify-between"
      >
        <a href="#top" className="flex items-center gap-2.5">
          {/* lattice-dot brand mark */}
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rotate-45 rounded-[3px] bg-accent shadow-glow-sm"
          />
          <span className="font-display text-sm font-semibold uppercase tracking-[0.24em] text-white">
            Lattis&nbsp;AI
          </span>
        </a>

        <div className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm text-slate-soft transition-colors hover:text-white"
            >
              {l.label}
            </a>
          ))}
        </div>

        <a
          href="#early-access"
          className="rounded-lg border border-accent/40 px-4 py-2 font-mono text-xs text-accent transition hover:border-accent hover:bg-accent/10"
        >
          Join waitlist
        </a>
      </nav>
    </header>
  );
}
