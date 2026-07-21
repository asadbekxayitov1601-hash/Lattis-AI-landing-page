import dynamic from "next/dynamic";

import BenchmarkDashboard from "@/components/BenchmarkDashboard";
import FinalCTA from "@/components/FinalCTA";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Navbar from "@/components/Navbar";
import ScrollReveal from "@/components/ScrollReveal";
import ValueProps from "@/components/ValueProps";

/**
 * The 3D lattice is the heaviest asset on the page, so it is:
 *  - client-only (ssr: false — three.js never runs on the server),
 *  - code-split (three/R3F chunks load after first paint),
 *  - replaced by a lightweight CSS glow while loading, so LCP is the
 *    headline text, never the canvas.
 * GSAP ScrollTrigger inside ParticleLattice contracts the lattice as the
 * user scrolls (continuous cloud -> discrete grid: the quantization story).
 */
const ParticleLattice = dynamic(
  () => import("@/components/ParticleLattice"),
  {
    ssr: false,
    loading: () => (
      <div aria-hidden className="absolute inset-0 animate-pulseline bg-hero-radial" />
    ),
  },
);

export default function Page() {
  return (
    <div id="top">
      <Navbar />
      <main>
        <ScrollReveal>
          {/* Hero's slot is `relative min-h-*`; the lattice must fill it. */}
          <Hero canvas={<ParticleLattice className="absolute inset-0" />} />
          <ValueProps />
          <BenchmarkDashboard />
          <FinalCTA />
        </ScrollReveal>
      </main>
      <Footer />
    </div>
  );
}
