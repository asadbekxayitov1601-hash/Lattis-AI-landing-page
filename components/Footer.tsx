/**
 * Footer — quiet close. Server component, zero client JS.
 * No fabricated links (no social accounts, no docs that don't exist yet):
 * only the in-page anchors and an email placeholder the founder replaces.
 */
export default function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="container-page flex flex-col items-start justify-between gap-8 py-12 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-2 w-2 rotate-45 rounded-[2px] bg-accent"
            />
            <span className="font-display text-sm font-semibold uppercase tracking-[0.24em] text-white">
              Lattis&nbsp;AI
            </span>
          </div>
          <p className="mt-3 max-w-xs font-mono text-xs leading-relaxed text-slate-dim">
            Local-first inference. Your hardware, your weights, your data.
          </p>
        </div>

        <nav aria-label="Footer" className="flex gap-8">
          <a
            href="#why"
            className="text-sm text-slate-soft transition-colors hover:text-white"
          >
            Why local-first
          </a>
          <a
            href="#benchmarks"
            className="text-sm text-slate-soft transition-colors hover:text-white"
          >
            Benchmarks
          </a>
          <a
            href="#early-access"
            className="text-sm text-slate-soft transition-colors hover:text-white"
          >
            Early access
          </a>
        </nav>
      </div>

      <div className="border-t border-line/60">
        <div className="container-page flex flex-col gap-2 py-6 font-mono text-[11px] text-slate-dim md:flex-row md:items-center md:justify-between">
          <span>© {new Date().getFullYear()} Lattis AI. All rights reserved.</span>
          <span>Built local-first · no trackers, no cookies on this page</span>
        </div>
      </div>
    </footer>
  );
}
