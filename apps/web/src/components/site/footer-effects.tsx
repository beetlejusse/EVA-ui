"use client";

import { type ReactNode, useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

function motionAllowed() {
  return (
    typeof window !== "undefined" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    window.matchMedia("(pointer: fine)").matches
  );
}

/** The footer card: a dot-grid surface with a soft accent blob in the corner. */
export function FooterSurface({
  children,
  className,
}: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <div className="pointer-events-none absolute inset-0 bg-grid mask-fade-radial opacity-70" />
      <div
        aria-hidden
        className="-right-32 pointer-events-none absolute top-0 size-[32rem] rounded-full bg-primary/10 blur-[140px]"
      />
      {children}
    </div>
  );
}

const LETTERS = [
  { char: "E", accent: false },
  { char: "v", accent: false },
  { char: "a", accent: false },
  { char: "U", accent: true },
  { char: "I", accent: true },
];

/** How far (in px) the cursor's influence on a letter reaches. */
const REACH = 380;

/**
 * The giant wordmark along the footer's bottom edge. Each letter reacts to
 * how close the cursor is: it lifts, and fills with the accent color, then
 * settles back as the pointer moves away. Purely decorative, so it is hidden
 * from assistive tech.
 */
export function FooterWordmark({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !motionAllowed()) return;
    const letters = Array.from(el.querySelectorAll<HTMLElement>("[data-letter]"));

    let frame = 0;
    let x = 0;
    let y = 0;

    const apply = () => {
      frame = 0;
      for (const letter of letters) {
        const rect = letter.getBoundingClientRect();
        const dx = x - (rect.left + rect.width / 2);
        const dy = y - (rect.top + rect.height / 2);
        const proximity = Math.max(0, 1 - Math.hypot(dx, dy) / REACH);
        letter.style.setProperty("--p", (proximity * proximity).toFixed(3));
      }
    };
    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const reset = () => {
      for (const letter of letters) letter.style.setProperty("--p", "0");
    };

    // The pointer is only tracked while the wordmark is on screen. It sits at
    // the very bottom of every page, so without this each mouse move anywhere
    // on the site would measure five letters that nobody can see.
    let listening = false;
    const listen = () => {
      if (listening) return;
      listening = true;
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", reset);
    };
    const unlisten = () => {
      if (!listening) return;
      listening = false;
      cancelAnimationFrame(frame);
      frame = 0;
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", reset);
      reset();
    };

    if (typeof IntersectionObserver === "undefined") {
      listen();
      return unlisten;
    }
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
      if (entry?.isIntersecting) listen();
      else unlisten();
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      unlisten();
    };
  }, []);

  return (
    <div ref={ref} aria-hidden className={cn("h-[17vw] select-none overflow-hidden", className)}>
      <div className="flex justify-center pt-[1.5vw] font-black font-display text-[29vw] leading-[0.8] tracking-[-0.04em]">
        {LETTERS.map(({ char, accent }) => (
          <span
            key={char}
            data-letter
            className="inline-block transition-[transform,color] duration-500 ease-out will-change-transform"
            style={{
              transform: "translate3d(0, calc(var(--p, 0) * -3%), 0)",
              color: `color-mix(in srgb, var(--primary) calc(var(--p, 0) * 55%), color-mix(in srgb, var(${
                accent ? "--primary" : "--foreground"
              }) ${accent ? "14%" : "5%"}, transparent))`,
            }}
          >
            {char}
          </span>
        ))}
      </div>
    </div>
  );
}
