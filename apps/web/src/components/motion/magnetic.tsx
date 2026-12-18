"use client";

import { type ReactNode, type PointerEvent as ReactPointerEvent, useRef } from "react";

import { gsap, prefersReducedMotion } from "@/lib/gsap";

interface MagneticProps {
  children: ReactNode;
  className?: string;
  /** How strongly the element follows the cursor, 0–1. */
  strength?: number;
}

/**
 * Wraps an element (typically a CTA button) and pulls it gently toward the
 * cursor on hover, snapping back on leave — the "magnetic button" pattern
 * common to premium product sites. Desktop-only (mouse pointer type), and
 * inert under `prefers-reduced-motion`.
 */
export function Magnetic({ children, className, strength = 0.35 }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const quickX = useRef<((value: number) => void) | null>(null);
  const quickY = useRef<((value: number) => void) | null>(null);

  function ensureQuick() {
    if (!ref.current || quickX.current) return;
    quickX.current = gsap.quickTo(ref.current, "x", { duration: 0.5, ease: "power3.out" });
    quickY.current = gsap.quickTo(ref.current, "y", { duration: 0.5, ease: "power3.out" });
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || prefersReducedMotion()) return;
    const el = ref.current;
    if (!el) return;
    ensureQuick();
    const rect = el.getBoundingClientRect();
    const relX = event.clientX - (rect.left + rect.width / 2);
    const relY = event.clientY - (rect.top + rect.height / 2);
    quickX.current?.(relX * strength);
    quickY.current?.(relY * strength);
  }

  function onPointerLeave() {
    ensureQuick();
    quickX.current?.(0);
    quickY.current?.(0);
  }

  return (
    <div
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={className}
      style={{ willChange: "transform" }}
    >
      {children}
    </div>
  );
}
