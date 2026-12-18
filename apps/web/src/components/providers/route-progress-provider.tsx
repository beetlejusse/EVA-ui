"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { EASE, gsap } from "@/lib/gsap";

/**
 * A slim top-of-viewport progress bar that starts the instant a same-origin
 * link is clicked (before Next has even resolved the navigation) and
 * completes once the new route has rendered. This is what makes navigation
 * *feel* instant even though real work is happening between the click and the
 * paint — the UI never sits there looking unresponsive.
 */
export function RouteProgressProvider() {
  const barRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const hideTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const anchor = (event.target as HTMLElement | null)?.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;

      const bar = barRef.current;
      if (!bar) return;
      window.clearTimeout(hideTimer.current);
      gsap.killTweensOf(bar);
      gsap.set(bar, { scaleX: 0, opacity: 1 });
      gsap.to(bar, { scaleX: 0.82, duration: 0.8, ease: EASE.out });
    }

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // The new route has rendered — snap the bar to 100%, then fade it out.
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentionally keyed only on pathname
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    window.clearTimeout(hideTimer.current);
    gsap.killTweensOf(bar);
    gsap.to(bar, {
      scaleX: 1,
      duration: 0.25,
      ease: EASE.out,
      onComplete: () => {
        hideTimer.current = window.setTimeout(() => {
          gsap.to(bar, {
            opacity: 0,
            duration: 0.3,
            onComplete: () => gsap.set(bar, { scaleX: 0 }),
          });
        }, 100);
      },
    });
    return () => window.clearTimeout(hideTimer.current);
  }, [pathname]);

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[999] h-[2px] origin-left scale-x-0 bg-linear-to-r from-primary via-primary/70 to-primary opacity-0 shadow-[0_0_12px_var(--primary)]"
    />
  );
}
