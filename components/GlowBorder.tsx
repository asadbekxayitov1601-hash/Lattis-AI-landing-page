"use client";

/**
 * GlowBorder — pointer-tracking conic border glow.
 *
 * Ported from Aceternity UI's "Glowing Effect" via the 21st.dev catalog
 * (https://21st.dev/@manuarora700/components/glowing-effect), adapted for
 * this codebase:
 *  - zero new dependencies: `motion/react`'s animate() replaced with a
 *    hand-rolled rAF ease-out tween; `cn()` not needed (static classes),
 *  - recolored from Aceternity's pink/gold palette to the Lattis cyan/teal
 *    system (#06B6D4 / #2DD4BF / #3B82F6),
 *  - prefers-reduced-motion disables pointer tracking entirely,
 *  - decorative-only: aria-hidden, pointer-events-none, and inert until the
 *    pointer approaches — in rAF-starved contexts it simply never lights up.
 *
 * Usage: place inside a `relative` rounded container; the glow inherits the
 * parent's radius via rounded-[inherit].
 */
import { memo, useCallback, useEffect, useRef } from "react";

interface GlowBorderProps {
  /** aperture of the glow arc, in degrees of half-width */
  spread?: number;
  /** how far outside the element the pointer still activates it, px */
  proximity?: number;
  /** dead zone around the element center (0..1 of min dimension) */
  inactiveZone?: number;
  borderWidth?: number;
}

const GlowBorder = memo(function GlowBorder({
  spread = 34,
  proximity = 56,
  inactiveZone = 0.02,
  borderWidth = 1.5,
}: GlowBorderProps) {
  const ref = useRef<HTMLDivElement>(null);
  const moveRaf = useRef(0);
  const tweenRaf = useRef(0);
  const last = useRef({ x: 0, y: 0 });

  const handleMove = useCallback(
    (e?: { x: number; y: number }) => {
      if (!ref.current) return;
      cancelAnimationFrame(moveRaf.current);
      moveRaf.current = requestAnimationFrame(() => {
        const el = ref.current;
        if (!el) return;
        const { left, top, width, height } = el.getBoundingClientRect();
        const mx = e?.x ?? last.current.x;
        const my = e?.y ?? last.current.y;
        if (e) last.current = { x: mx, y: my };

        const cx = left + width * 0.5;
        const cy = top + height * 0.5;
        if (
          Math.hypot(mx - cx, my - cy) <
          0.5 * Math.min(width, height) * inactiveZone
        ) {
          el.style.setProperty("--active", "0");
          return;
        }
        const active =
          mx > left - proximity &&
          mx < left + width + proximity &&
          my > top - proximity &&
          my < top + height + proximity;
        el.style.setProperty("--active", active ? "1" : "0");
        if (!active) return;

        const current = parseFloat(el.style.getPropertyValue("--start")) || 0;
        const target = (180 * Math.atan2(my - cy, mx - cx)) / Math.PI + 90;
        const diff = ((target - current + 180) % 360) - 180;

        // rAF ease-out tween (replaces motion/react's animate())
        cancelAnimationFrame(tweenRaf.current);
        const t0 = performance.now();
        const DURATION = 600;
        const step = (t: number) => {
          const p = Math.min(1, (t - t0) / DURATION);
          const eased = 1 - Math.pow(1 - p, 3);
          el.style.setProperty("--start", String(current + diff * eased));
          if (p < 1) tweenRaf.current = requestAnimationFrame(step);
        };
        tweenRaf.current = requestAnimationFrame(step);
      });
    },
    [inactiveZone, proximity],
  );

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onScroll = () => handleMove();
    const onPointer = (e: PointerEvent) => handleMove(e);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.body.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      cancelAnimationFrame(moveRaf.current);
      cancelAnimationFrame(tweenRaf.current);
      window.removeEventListener("scroll", onScroll);
      document.body.removeEventListener("pointermove", onPointer);
    };
  }, [handleMove]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={
        {
          "--spread": spread,
          "--start": "0",
          "--active": "0",
          "--gbw": `${borderWidth}px`,
          "--gradient": `radial-gradient(circle, #2DD4BF 10%, #2DD4BF00 20%),
            radial-gradient(circle at 40% 40%, #06B6D4 5%, #06B6D400 15%),
            radial-gradient(circle at 60% 60%, #3B82F6 10%, #3B82F600 20%),
            repeating-conic-gradient(
              from 236.84deg at 50% 50%,
              #06B6D4 0%,
              #2DD4BF 25%,
              #3B82F6 50%,
              #22D3EE 75%,
              #06B6D4 100%
            )`,
        } as React.CSSProperties
      }
      className="pointer-events-none absolute inset-0 rounded-[inherit]"
    >
      <div
        className={
          'rounded-[inherit] after:absolute after:inset-[calc(-1*var(--gbw))] after:rounded-[inherit] after:content-[""] ' +
          "after:[border:var(--gbw)_solid_transparent] " +
          "after:[background:var(--gradient)] after:[background-attachment:fixed] " +
          "after:opacity-[var(--active)] after:transition-opacity after:duration-300 " +
          "after:[mask-clip:padding-box,border-box] after:[mask-composite:intersect] " +
          "after:[mask-image:linear-gradient(#0000,#0000),conic-gradient(from_calc((var(--start)-var(--spread))*1deg),#00000000_0deg,#fff,#00000000_calc(var(--spread)*2deg))]"
        }
      />
    </div>
  );
});

export default GlowBorder;
