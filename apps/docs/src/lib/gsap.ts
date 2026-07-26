"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

/**
 * Central GSAP registration. Imported (for side effects) once by any client
 * component that needs ScrollTrigger or SplitText — safe to import repeatedly,
 * `gsap.registerPlugin` is idempotent. Never touches the DOM at module scope,
 * so it's safe under React Strict Mode / SSR.
 */
let registered = false;
export function ensureGsapRegistered() {
  if (registered || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  registered = true;
}

ensureGsapRegistered();

/** Whether the user has asked for reduced motion — check before animating. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Shared easing curves used across the site for a consistent, premium feel. */
export const EASE = {
  out: "power3.out",
  inOut: "power2.inOut",
  smooth: "power4.out",
  back: "back.out(1.6)",
} as const;

export { gsap, ScrollTrigger, SplitText };
