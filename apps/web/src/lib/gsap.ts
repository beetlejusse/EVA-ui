"use client";

import { gsap } from "gsap";

/*
 * GSAP core only. Scroll-triggered reveals use IntersectionObserver (see
 * hooks/use-reveal.ts), which costs nothing while scrolling and never needs
 * re-measuring when the page height changes, so ScrollTrigger is not loaded.
 */

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export const EASE = {
  out: "power3.out",
  inOut: "power2.inOut",
  smooth: "power4.out",
  back: "back.out(1.6)",
} as const;

export { gsap };
