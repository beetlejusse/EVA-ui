"use client";

import { type ReactNode, type PointerEvent as ReactPointerEvent, useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

interface SpotlightProps {
  children: ReactNode;
  className?: string;
}

/**
 * A cursor-following radial highlight for glass surfaces, defined by the
 * `.spotlight` utility in globals.css. Position is pushed straight to CSS
 * custom properties (no React state, no GSAP) so it tracks the pointer at
 * full frame rate with zero re-renders. Pointer events can arrive several
 * times per frame, so they are coalesced: the element is measured and
 * restyled at most once per animation frame. Give inner content
 * `relative z-10` — the glow paints on a pseudo-element behind it.
 */
export function Spotlight({ children, className }: SpotlightProps) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    pointer.current.x = event.clientX;
    pointer.current.y = event.clientY;
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--spotlight-x", `${pointer.current.x - rect.left}px`);
      el.style.setProperty("--spotlight-y", `${pointer.current.y - rect.top}px`);
    });
  }

  return (
    <div ref={ref} onPointerMove={onPointerMove} className={cn("spotlight", className)}>
      {children}
    </div>
  );
}
