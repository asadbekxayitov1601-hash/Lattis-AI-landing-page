import type { ReactNode } from "react";
import WaitlistForm from "./WaitlistForm";

interface HeroProps {
  /**
   * Slot for the 3D scene. The assembler injects its client-side R3F canvas
   * here so this file can stay a server component — all interactivity lives
   * in the children (WaitlistForm, the injected canvas).
   */
  canvas: ReactNode;
}

export default function Hero({ canvas }: HeroProps) {
  return (
    <section className="container-page grid items-center gap-12 py-24 md:py-32 lg:grid-cols-2 lg:gap-16">
      {/* Left: message + capture */}
      <div>
        {/* badge chip: quiet mono capsule with a live pulse dot */}
        <p className="inline-flex items-center gap-2.5 rounded-full border border-accent/30 bg-accent/5 px-4 py-1.5">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 animate-pulseline rounded-full bg-accent-teal"
          />
          <span className="eyebrow">Local-first inference engine</span>
        </p>

        <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.06] tracking-tight text-white sm:text-5xl xl:text-6xl">
          <span className="block">Run Large LLMs Locally.</span>
          <span className="block text-accent">Zero Server Costs.</span>
          <span className="block">100% Privacy.</span>
        </h1>

        <p className="mt-6 max-w-md text-base leading-relaxed text-slate-soft">
          Lattis quantizes large language models to run fully air-gapped on
          hardware you control — weights and prompts never leave the building.
        </p>

        <div className="mt-8">
          <WaitlistForm compact />
        </div>

        <p className="mt-6 font-mono text-xs text-slate-dim">
          Closed-source C++ core · DLIM quantization · Ships as a desktop app
        </p>
      </div>

      {/* Right: 3D canvas slot. bg-hero-radial is the single glow moment for
          this viewport — keep the injected scene's own lighting restrained. */}
      <div className="relative min-h-[320px] overflow-hidden rounded-3xl border border-line bg-hero-radial sm:min-h-[420px] lg:min-h-[520px]">
        {canvas}
      </div>
    </section>
  );
}
