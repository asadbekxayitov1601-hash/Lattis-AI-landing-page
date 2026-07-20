"use client";

/**
 * ScrollReveal — GSAP ScrollTrigger orchestration for section entrances.
 *
 * Any child subtree element carrying `data-reveal` is animated once as it
 * enters the viewport: translateY(24px) + fade, stagger within a section.
 * Server components stay server components — they just annotate elements
 * with `data-reveal`; this single client wrapper owns all the animation.
 *
 * GSAP is imported dynamically inside the effect so it never lands in the
 * initial bundle and never executes during SSR. Reduced-motion users get
 * content instantly (no registration at all).
 */
import { useEffect, useRef } from "react";

export default function ScrollReveal({
  children,
}: {
  children: React.ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = rootRef.current;
    if (!root) return;

    let killed = false;
    let triggers: { kill: () => void }[] = [];
    let fallback: ReturnType<typeof setTimeout> | undefined;

    void (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (killed) return;
      gsap.registerPlugin(ScrollTrigger);

      const tweens: gsap.core.Tween[] = [];
      // Group reveal targets by section so each section staggers as a unit.
      const sections = root.querySelectorAll<HTMLElement>("section");
      sections.forEach((section) => {
        const targets = section.querySelectorAll<HTMLElement>("[data-reveal]");
        if (targets.length === 0) return;
        const tween = gsap.from(targets, {
          y: 24,
          autoAlpha: 0,
          duration: 0.7,
          ease: "power2.out",
          stagger: 0.12,
          scrollTrigger: {
            trigger: section,
            start: "top 78%",
            once: true,
          },
        });
        tweens.push(tween);
        if (tween.scrollTrigger) triggers.push(tween.scrollTrigger);
      });

      // FAIL-OPEN GUARD: gsap.from hides content immediately and relies on
      // rAF-driven ScrollTrigger to reveal it. In rAF-starved contexts
      // (heavily throttled background tabs, battery savers, odd webviews)
      // that reveal may never come — so after a grace period, force any
      // unfired reveal to its end state. Worst case becomes "animation
      // skipped", never "content missing".
      fallback = setTimeout(() => {
        tweens.forEach((t) => {
          if (t.progress() === 0) t.progress(1);
        });
      }, 5000);
    })();

    return () => {
      killed = true;
      if (fallback) clearTimeout(fallback);
      triggers.forEach((t) => t.kill());
      triggers = [];
    };
  }, []);

  return <div ref={rootRef}>{children}</div>;
}
