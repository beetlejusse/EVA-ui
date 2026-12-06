"use client";

import { useEffect, useRef } from "react";

/**
 * Marks an element with `data-offscreen="true"` whenever it is scrolled out
 * of view; globals.css pauses every CSS animation inside a marked element.
 *
 * Infinite decorative loops (backdrop bars, glows, marquees) otherwise keep
 * animating for the whole visit, costing compositor time and battery for
 * something nobody can see. The attribute is written straight to the DOM, so
 * toggling it never re-renders React.
 *
 * @param rootMargin Grows the viewport used for the check, so a loop is
 *   already running again just before it scrolls back into view.
 */
export function usePauseOffscreen<T extends HTMLElement = HTMLDivElement>(rootMargin = "200px") {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        if (entry.isIntersecting) el.removeAttribute("data-offscreen");
        else el.setAttribute("data-offscreen", "true");
      },
      { rootMargin }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      el.removeAttribute("data-offscreen");
    };
  }, [rootMargin]);

  return ref;
}
