/**
 * ValueProps — server component, zero client JS.
 *
 * Reveal animation contract: each card carries [data-reveal]. The assembler
 * wraps this section in its <ScrollReveal> client component, whose GSAP
 * ScrollTrigger fades/raises every [data-reveal] element as it enters the
 * viewport (and skips the motion under prefers-reduced-motion).
 */

/* Inline stroke icons — 1.5px, currentColor, no icon library. */

function CloudOffIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      aria-hidden="true"
    >
      {/* cloud */}
      <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a4 4 0 0 0 0-8z" />
      {/* strike-through: no cloud, no cloud bill */}
      <path d="M4 4l16 16" />
    </svg>
  );
}

function ShieldCheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 11.5l2 2 4-4.5" />
    </svg>
  );
}

function ChipIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <rect x="5" y="5" width="14" height="14" rx="2" />
      <rect x="9.5" y="9.5" width="5" height="5" />
      <path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3" />
    </svg>
  );
}

const PROPS = [
  {
    title: "Zero Cloud Fees",
    body: "Run on hardware you already own. No per-token pricing, no egress fees, no metered API — your inference cost stops scaling with usage.",
    icon: <CloudOffIcon />,
  },
  {
    title: "Air-Gapped Security",
    body: "Weights and prompts never leave the machine. Deploy on fully isolated networks, where nothing leaks because nothing is sent.",
    icon: <ShieldCheckIcon />,
  },
  {
    title: "Low-Level Performance",
    body: "Proprietary DLIM kernels written in C++ — SIMD, integer math and bit-level ops engineered to pull real throughput from commodity hardware.",
    icon: <ChipIcon />,
  },
] as const;

import GlowBorder from "./GlowBorder";

export default function ValueProps() {
  return (
    <section id="why" className="container-page scroll-mt-24 py-24 md:py-32">
      <div className="max-w-2xl">
        <p className="eyebrow">Why local-first</p>
        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white md:text-4xl">
          Enterprise inference, without the cloud.
        </h2>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {PROPS.map((p) => (
          // [data-reveal]: animated by the assembler's ScrollReveal wrapper (see header comment).
          // relative: hosts the pointer-tracking GlowBorder (21st.dev port).
          <article key={p.title} data-reveal className="card relative">
            <GlowBorder />
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface text-accent">
              {p.icon}
            </div>
            <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-white">
              {p.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-soft">
              {p.body}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
