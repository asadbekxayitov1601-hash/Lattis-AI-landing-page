"use client";

import { useEffect, useRef } from "react";
import { METRICS } from "@/lib/metrics";
import GlowBorder from "./GlowBorder";

/**
 * BenchmarkDashboard — terminal-chrome metrics panel.
 *
 * Every number here is derived from lib/metrics.ts (values, decimals, suffixes
 * AND bar geometry) — nothing is hardcoded. GSAP ScrollTrigger counts the
 * numbers up and grows the comparison bars once, when the panel scrolls into
 * view; under prefers-reduced-motion the server-rendered final values are
 * simply left in place.
 */

/** Split a metric string like "3.5x" into number, suffix and decimal places. */
function parseMetric(value: string) {
  const num = parseFloat(value);
  const suffix = value.replace(/[\d.]/g, "");
  const frac = value.split(".")[1];
  const decimals = frac ? frac.replace(/\D/g, "").length : 0;
  return { num, suffix, decimals };
}

/**
 * Bar geometry, all derived from METRICS:
 *  - speedup n×  → FP32 baseline runs at 1/n the width of the Lattis bar
 *  - memory  n×  → Lattis footprint is 1/n of the FP32 baseline
 *  - mse     v   → residual quantization error v vs. unit signal power (1.0)
 */
const TILES = (() => {
  const speed = parseMetric(METRICS.speedup.value);
  const mem = parseMetric(METRICS.memory.value);
  const err = parseMetric(METRICS.mse.value);
  return [
    {
      metric: METRICS.speedup,
      ...speed,
      bars: [
        { label: "FP32", pct: 100 / speed.num, accent: false },
        { label: "Lattis", pct: 100, accent: true },
      ],
    },
    {
      metric: METRICS.memory,
      ...mem,
      bars: [
        { label: "FP32", pct: 100, accent: false },
        { label: "Lattis", pct: 100 / mem.num, accent: true },
      ],
    },
    {
      metric: METRICS.mse,
      ...err,
      bars: [
        { label: "Signal", pct: 100, accent: false },
        { label: "Error", pct: err.num * 100, accent: true },
      ],
    },
  ];
})();

export default function BenchmarkDashboard() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // Reduced motion: the markup already renders final values and bar widths —
    // skip GSAP entirely and leave the static state in place.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;
    let fallback: ReturnType<typeof setTimeout> | undefined;

    // GSAP + ScrollTrigger are dynamically imported inside the effect so they
    // stay out of the server bundle and the initial JS chunk.
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger); // idempotent — registers once

        const ctx = gsap.context(() => {
          const counters = gsap.utils.toArray<HTMLElement>("[data-count]");
          const bars = gsap.utils.toArray<HTMLElement>("[data-bar]");

          // Start state (only applied when we are actually going to animate):
          // zeroed numbers, collapsed bars.
          counters.forEach((el) => {
            el.textContent =
              (0).toFixed(Number(el.dataset.decimals ?? 0)) +
              (el.dataset.suffix ?? "");
          });
          gsap.set(bars, { scaleX: 0, transformOrigin: "0% 50%" });

          // ScrollTrigger orchestration: one timeline, fired once when the
          // dashboard reaches 75% of the viewport height. It counts every
          // tile up to its METRICS value and grows the comparison bars in
          // parallel.
          const tl = gsap.timeline({
            defaults: { ease: "power2.out" },
            scrollTrigger: { trigger: root, start: "top 75%", once: true },
          });

          counters.forEach((el) => {
            const target = parseFloat(el.dataset.target ?? "0");
            const decimals = Number(el.dataset.decimals ?? 0);
            const suffix = el.dataset.suffix ?? "";
            const state = { v: 0 };
            tl.to(
              state,
              {
                v: target,
                duration: 1.4,
                onUpdate: () => {
                  el.textContent = state.v.toFixed(decimals) + suffix;
                },
              },
              0,
            );
          });

          tl.to(bars, { scaleX: 1, duration: 1.1, stagger: 0.06 }, 0.1);

          // FAIL-OPEN GUARD: we zeroed the server-rendered values above and
          // depend on rAF-driven ScrollTrigger to restore them. In rAF-starved
          // contexts (throttled background tabs, battery savers) that never
          // happens — so after a grace period, jump the timeline to its end.
          // Worst case becomes "count-up skipped", never "metrics stuck at 0".
          fallback = setTimeout(() => {
            if (tl.progress() === 0) tl.progress(1);
          }, 5000);
        }, root);

        // Kill the timeline + its ScrollTrigger on unmount.
        cleanup = () => ctx.revert();
      },
    );

    return () => {
      cancelled = true;
      if (fallback) clearTimeout(fallback);
      cleanup?.();
    };
  }, []);

  return (
    <section
      id="benchmarks"
      className="container-page scroll-mt-24 py-24 md:py-32"
    >
      <div className="max-w-2xl">
        <p className="eyebrow">Benchmarks</p>
        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white md:text-4xl">
          The numbers, on your hardware.
        </h2>
      </div>

      {/* relative: hosts the pointer-tracking GlowBorder (21st.dev port).
          overflow-hidden moved to an inner wrapper so the glow's -inset
          pseudo-element isn't clipped. */}
      <div
        ref={rootRef}
        className="relative mt-12 rounded-2xl border border-line bg-surface shadow-card"
      >
        <GlowBorder spread={28} proximity={72} />
        <div className="overflow-hidden rounded-[inherit]">
        {/* Terminal chrome */}
        <div className="flex items-center gap-3 border-b border-line bg-surface-2/60 px-5 py-3">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400/50" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/50" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/50" />
          </div>
          <span className="font-mono text-xs text-slate-soft">
            lattis --bench
          </span>
          <span
            className="ml-auto h-1.5 w-1.5 animate-pulseline rounded-full bg-accent-teal"
            aria-hidden="true"
          />
        </div>

        {/* Metric tiles */}
        <dl className="grid grid-cols-1 divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0">
          {TILES.map((t) => (
            <div key={t.metric.label} className="p-6 md:p-8">
              <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-dim">
                {t.metric.label}
              </dt>
              <dd className="mt-3">
                <span
                  data-count
                  data-target={t.num}
                  data-decimals={t.decimals}
                  data-suffix={t.suffix}
                  className="font-mono text-4xl font-medium tabular-nums text-white md:text-5xl"
                >
                  {t.metric.value}
                </span>
                <p className="mt-1 font-mono text-xs text-slate-dim">
                  {t.metric.sub}
                </p>

                {/* Baseline vs. Lattis comparison bars — pure divs, widths
                    derived from METRICS above. Decorative: the number carries
                    the information. */}
                <div className="mt-6 space-y-2" aria-hidden="true">
                  {t.bars.map((b) => (
                    <div key={b.label} className="flex items-center gap-3">
                      <span className="w-12 shrink-0 font-mono text-[10px] uppercase tracking-wider text-slate-dim">
                        {b.label}
                      </span>
                      <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/5">
                        <div
                          data-bar
                          className={
                            b.accent
                              ? "h-full origin-left rounded-full bg-accent"
                              : "h-full origin-left rounded-full bg-slate-dim/50"
                          }
                          style={{ width: `${b.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </dd>
            </div>
          ))}
        </dl>

        <p className="border-t border-line px-6 py-4 font-mono text-[11px] text-slate-dim">
          Measured on commodity hardware · full methodology in the technical
          report
        </p>
        </div>
      </div>
    </section>
  );
}
