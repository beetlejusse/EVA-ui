"use client";

import { useGSAP } from "@gsap/react";
import { type ReactNode, useEffect, useRef } from "react";

import { EASE, gsap, prefersReducedMotion } from "@/lib/gsap";

/**
 * False until the first page has mounted in the browser. The page the server
 * rendered is already on screen when React hydrates, so replaying the
 * entrance there would hide content the visitor is already reading and fade
 * it back in. Only client-side navigations animate.
 */
let hasHydrated = false;

/**
 * Next.js remounts `template.tsx` on every navigation (unlike `layout.tsx`,
 * which persists), so this is where a route's entrance animation lives. Paired
 * with `RouteProgressProvider`'s instant-feedback bar, the net effect is that
 * navigation always looks like something happened immediately (the bar) and
 * finishes with an intentional, un-jarring reveal (this) — never a hard cut,
 * never a stall.
 */
export default function Template({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  // Read during render, so it stays stable across Strict Mode's effect replay.
  const isFirstPage = useRef(!hasHydrated);

  useEffect(() => {
    hasHydrated = true;
  }, []);

  useGSAP(
    () => {
      if (!ref.current || isFirstPage.current || prefersReducedMotion()) return;
      gsap.fromTo(
        ref.current,
        { autoAlpha: 0, y: 12 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.55,
          ease: EASE.out,
          // A leftover transform would turn this wrapper into the containing
          // block for every `position: fixed` element inside the page.
          clearProps: "opacity,visibility,transform",
        }
      );
    },
    { scope: ref }
  );

  return <div ref={ref}>{children}</div>;
}
