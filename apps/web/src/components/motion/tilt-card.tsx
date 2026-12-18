"use client";

import { type ReactNode, type PointerEvent as ReactPointerEvent, useRef } from "react";

import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

interface TiltCardProps {
  children: ReactNode;
  /** Applied to the outer wrapper — the real grid/flex item (sizing, spans, margins go here). */
  className?: string;
  /** Applied to the inner element that actually tilts. Rarely needed. */
  innerClassName?: string;
  /** Maximum tilt in degrees. */
  max?: number;
}

/**
 * A spatial 3D-tilt wrapper for cards — the surface subtly rotates to face
 * the cursor and lifts slightly, implying physical depth (a `perspective`
 * parent + `transform-style: preserve-3d`). Desktop-only, disabled under
 * `prefers-reduced-motion`.
 */
export function TiltCard({ children, className, innerClassName, max = 6 }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const quick = useRef<{
    rx: ((v: number) => void) | null;
    ry: ((v: number) => void) | null;
    scale: ((v: number) => void) | null;
  }>({ rx: null, ry: null, scale: null });

  function ensureQuick() {
    if (!ref.current || quick.current.rx) return;
    quick.current.rx = gsap.quickTo(ref.current, "rotateX", { duration: 0.6, ease: "power3.out" });
    quick.current.ry = gsap.quickTo(ref.current, "rotateY", { duration: 0.6, ease: "power3.out" });
    quick.current.scale = gsap.quickTo(ref.current, "scale", { duration: 0.4, ease: "power3.out" });
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || prefersReducedMotion()) return;
    const el = ref.current;
    if (!el) return;
    ensureQuick();
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    quick.current.ry?.((px - 0.5) * max * 2);
    quick.current.rx?.((0.5 - py) * max * 2);
    quick.current.scale?.(1.015);
  }

  function onPointerLeave() {
    ensureQuick();
    quick.current.rx?.(0);
    quick.current.ry?.(0);
    quick.current.scale?.(1);
  }

  return (
    <div className={cn("perspective-1000", className)}>
      <div
        ref={ref}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        className={cn("preserve-3d h-full", innerClassName)}
        style={{ willChange: "transform" }}
      >
        {children}
      </div>
    </div>
  );
}
