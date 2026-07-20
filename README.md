# Lattis AI landing page

Single-page marketing site for **Lattis AI** — a local-first, closed-source AI
quantization engine (proprietary DLIM algorithm, C++ core, Flutter desktop GUI)
that runs large LLMs fully air-gapped on local hardware.

Built with **Next.js 14 (App Router) · React Three Fiber · GSAP ScrollTrigger ·
Tailwind CSS**. Dark developer aesthetic: ground `#0B0F19`, cyan/teal accent.

## Structure

| Section | Component | Notes |
|---|---|---|
| Hero | `components/Hero.tsx` | Headline + waitlist form (left) · interactive 3D particle lattice (right) |
| 3D canvas | `components/ParticleLattice.tsx` | Instanced point lattice; mouse parallax; **GSAP ScrollTrigger contracts the lattice on scroll** (continuous → discrete: the quantization metaphor); pauses offscreen; honors `prefers-reduced-motion` |
| Value props | `components/ValueProps.tsx` | Zero Cloud Fees · Air-Gapped Security · Low-Level Performance |
| Benchmarks | `components/BenchmarkDashboard.tsx` | Metric tiles with GSAP count-up, driven by `lib/metrics.ts` |
| Final CTA | `components/FinalCTA.tsx` | Centered waitlist capture |
| Waitlist API | `app/api/waitlist/route.ts` | Validates + logs; wire your ESP/DB at the marked TODO before launch |

## Performance decisions

- 3D bundle is `dynamic(..., { ssr: false })` + code-split — LCP is the headline text, never the canvas.
- Fonts self-hosted via `next/font` (zero external requests, no CLS).
- One draw call for the entire particle system; DPR clamped; render loop pauses when offscreen/hidden.
- GSAP loaded dynamically inside effects — never in the initial bundle, never during SSR.
- All animations disabled under `prefers-reduced-motion`.

## Metrics honesty (read before launch)

Every number on the page comes from **`lib/metrics.ts`**, which carries a
provenance ledger: `0.1195 MSE` is measured, `4x memory` is arithmetic
(FP32→int8), **`3.5x speedup` is a marketing target not yet backed by the
benchmark suite** (measured today: 2.0–2.8x kernel-level, ~2.6x token
throughput). Substantiate it or edit that one file before shipping.

## Develop

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
```
