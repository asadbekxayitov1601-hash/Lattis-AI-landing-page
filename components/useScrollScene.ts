"use client";

/**
 * useScrollScene — the bridge between page input (scroll, pointer, motion
 * preference) and the R3F render loop, with ZERO React re-renders on the
 * hot path.
 *
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │ SCROLL CONTRACT (writer side lives here, consumer side in               │
 * │ ParticleLattice's useFrame):                                            │
 * │                                                                         │
 * │   GSAP ScrollTrigger orchestrates every scroll-driven transform.        │
 * │   Its onUpdate callback WRITES a plain number into                      │
 * │   `scrollProgressRef.current` (0 = hero at top → 1 = intro span         │
 * │   scrolled). The useFrame loop READS that ref each frame and drives     │
 * │   the lattice contraction + camera dolly from it. Because the value     │
 * │   travels through a ref — never React state — scrolling costs no        │
 * │   reconciliation and the pointer/scroll handlers stay allocation-free.  │
 * └─────────────────────────────────────────────────────────────────────────┘
 *
 * gsap + ScrollTrigger are dynamically imported inside useEffect so this
 * module is SSR-safe (no window access at module scope) and gsap stays out
 * of the initial bundle. The plugin is registered once (registerPlugin is
 * idempotent) and the trigger instance is killed on unmount.
 */

import { useEffect, useRef, useState } from "react";
import type { MutableRefObject } from "react";

/** Minimal structural type for the ScrollTrigger instance we retain —
 *  avoids importing gsap types at module scope while staying strict-clean. */
type ScrollTriggerInstance = { kill: () => void; progress: number };

export type ScrollSceneRefs = {
  /** 0 → 1 scroll progress across the intro span. Written by ScrollTrigger. */
  scrollProgressRef: MutableRefObject<number>;
  /** Pointer position normalized to [-1, 1] in x/y. Written on pointermove. */
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  /** prefers-reduced-motion — when true no trigger or pointer listener exists. */
  reducedMotion: boolean;
};

export function useScrollScene(): ScrollSceneRefs {
  const scrollProgressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });

  // Lazy init reads the media query on the client's first render so users who
  // prefer reduced motion never see even one animated frame. The typeof guard
  // keeps the initializer safe if this ever runs during SSR.
  const [reducedMotion, setReducedMotion] = useState<boolean>(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  // Track live changes to the motion preference.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Pointer parallax source: normalized [-1, 1], written straight into a ref.
  // Listening on window (not the canvas) means parallax works even though the
  // canvas itself is pointer-events: none behind the hero content.
  useEffect(() => {
    if (reducedMotion) return; // parallax is motion too — disabled entirely
    const onMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reducedMotion]);

  // ─── GSAP SCROLLTRIGGER ORCHESTRATION ────────────────────────────────────
  // Dynamic import inside useEffect (SSR-safe, code-split), register once,
  // kill on cleanup. See the contract comment at the top of this file.
  useEffect(() => {
    if (reducedMotion) {
      // Static lattice: rest permanently in the final, fully-quantized pose.
      scrollProgressRef.current = 1;
      return;
    }
    let disposed = false;
    let trigger: ScrollTriggerInstance | null = null;

    void (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (disposed) return; // unmounted while the chunk was in flight
      gsap.registerPlugin(ScrollTrigger); // idempotent — safe to call again

      trigger = ScrollTrigger.create({
        start: 0,
        // Contraction completes ~2.5 viewports in, so the "quantization
        // moment" lands mid-page instead of dragging out to the footer.
        // Function form re-evaluates on ScrollTrigger.refresh() (resize).
        end: () => window.innerHeight * 2.5,
        onUpdate: (self) => {
          // WRITER side of the scroll contract: plain ref write, no React
          // state, no re-render. Consumed by useFrame in ParticleLattice.
          scrollProgressRef.current = self.progress;
        },
      });
      // Sync immediately in case the page was restored mid-scroll.
      scrollProgressRef.current = trigger.progress;
    })();

    return () => {
      disposed = true;
      trigger?.kill(); // no zombie scroll listeners after unmount
    };
  }, [reducedMotion]);

  return { scrollProgressRef, pointerRef, reducedMotion };
}
