"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type ProximityTextEffect = "weight" | "lift" | "color";

export interface ProximityTextProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** The text. Its letters respond one by one. */
  children: string;
  /** Element to render. Use the heading level the page needs. */
  as?: "span" | "p" | "div" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  /** How far the pointer reaches, in pixels. */
  radius?: number;
  /** What a letter does as the pointer comes closer. */
  effect?: ProximityTextEffect;
  /** Font weight at rest, for the weight effect. The font has to be variable. */
  from?: number;
  /** Font weight right under the pointer, for the weight effect. */
  to?: number;
  /** Color right under the pointer, for the color effect. */
  color?: string;
}

/** How quickly letters catch up with the pointer, per second. */
const RATE = 11;

function usePrefersReducedMotion() {
  return React.useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", notify);
      return () => query.removeEventListener("change", notify);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
}

/** Keeps `--proximity`, from 0 to 1, up to date on every letter of the host. */
function useProximity(
  ref: React.RefObject<HTMLElement | null>,
  { text, radius, disabled }: { text: string; radius: number; disabled: boolean }
) {
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new text means new letters to follow
  React.useEffect(() => {
    const host = ref.current;
    if (!host || disabled) return;

    const letters = Array.from(host.querySelectorAll<HTMLElement>("[data-letter]"), (element) => ({
      element,
      x: 0,
      y: 0,
      value: 0,
    }));
    const pointer = { x: 0, y: 0, present: false };
    let measured = false;
    let awake = false;
    let frame = 0;
    let last = 0;

    const draw = (now: number) => {
      frame = 0;
      // Cap the step so a stalled page does not make the letters jump.
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 1 / 60;
      last = now;

      const box = host.getBoundingClientRect();
      const x = pointer.x - box.left;
      const y = pointer.y - box.top;
      const near =
        pointer.present &&
        x > -radius &&
        x < box.width + radius &&
        y > -radius &&
        y < box.height + radius;
      if (!near && !awake) return;

      if (!measured) {
        measured = true;
        for (const letter of letters) {
          const rect = letter.element.getBoundingClientRect();
          letter.x = rect.left - box.left + rect.width / 2;
          letter.y = rect.top - box.top + rect.height / 2;
        }
      }

      const decay = Math.exp(-dt * RATE);
      awake = false;
      for (const letter of letters) {
        const distance = near ? Math.hypot(x - letter.x, y - letter.y) : radius;
        // A cosine falls off without an edge at either end.
        const goal = distance < radius ? 0.5 + 0.5 * Math.cos((Math.PI * distance) / radius) : 0;
        let next = goal + (letter.value - goal) * decay;
        if (Math.abs(next - goal) < 0.004) next = goal;
        else awake = true;
        if (next === letter.value) continue;
        letter.value = next;
        letter.element.style.setProperty("--proximity", next.toFixed(3));
      }
      // Asleep until the pointer moves again.
      if (awake) frame = requestAnimationFrame(draw);
    };
    const wake = () => {
      if (frame) return;
      if (!awake) last = 0;
      frame = requestAnimationFrame(draw);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.present = true;
      wake();
    };
    const onLeave = () => {
      pointer.present = false;
      wake();
    };
    const listen = (on: boolean) => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", wake, { capture: true });
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (!on) return;
      window.addEventListener("pointermove", onMove, { passive: true });
      // The text can also move under a pointer that rests.
      window.addEventListener("scroll", wake, { capture: true, passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    };

    const sightings = new IntersectionObserver(
      (entries) => listen(entries[entries.length - 1]?.isIntersecting ?? true),
      { rootMargin: `${radius}px` }
    );
    sightings.observe(host);
    const resizes = new ResizeObserver(() => {
      measured = false;
    });
    resizes.observe(host);

    return () => {
      cancelAnimationFrame(frame);
      listen(false);
      sightings.disconnect();
      resizes.disconnect();
      for (const { element } of letters) element.style.removeProperty("--proximity");
    };
  }, [ref, text, radius, disabled]);
}

const letterClasses: Record<ProximityTextEffect, string> = {
  weight: "[font-weight:calc(var(--proximity-from)+var(--proximity-gain)*var(--proximity,0))]",
  lift: "inline-block [transform:translateY(calc(var(--proximity,0)*-0.24em))]",
  color:
    "text-[color-mix(in_oklab,var(--proximity-color)_calc(var(--proximity,0)*100%),currentColor)]",
};

/**
 * Text whose letters respond to how close the pointer is: they gain weight,
 * lift off the line, or take on a color, and relax behind it.
 *
 * Each letter carries a `--proximity` variable from 0 to 1, so the effects are
 * plain CSS and nothing re-renders. Heavier letters are wider, so with the
 * weight effect each word keeps a box of fixed width and grows inside it: the
 * line never gets longer, wraps differently, or pushes its neighbors.
 *
 * It is decoration for a mouse or a pen. Assistive tech reads a hidden copy,
 * and on touch screens and under reduced motion the text stays at rest, so do
 * not let it carry meaning.
 */
const ProximityText = React.forwardRef<HTMLElement, ProximityTextProps>(
  (
    {
      as: Comp = "span",
      className,
      style,
      children: text,
      radius = 140,
      effect = "weight",
      from = 300,
      to = 800,
      color = "var(--primary)",
      ...props
    },
    ref
  ) => {
    const hostRef = React.useRef<HTMLElement>(null);
    React.useImperativeHandle(ref, () => hostRef.current as HTMLElement);
    const still = usePrefersReducedMotion();
    useProximity(hostRef, { text, radius: Math.max(1, radius), disabled: still });

    return (
      <Comp
        ref={hostRef as React.Ref<never>}
        data-slot="proximity-text"
        className={cn("relative", className)}
        style={
          {
            "--proximity-from": from,
            "--proximity-gain": to - from,
            // Between light and heavy: a little air at rest, room to grow.
            "--proximity-box": Math.round(from + (to - from) * 0.4),
            "--proximity-color": color,
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        <span className="select-none sr-only">{text}</span>
        <span aria-hidden="true">
          {text.split(/(\s+)/).map((part, partIndex) => {
            if (part === "" || /^\s+$/.test(part)) return part;
            const key = `${partIndex}-${part}`;
            const letters = Array.from(part, (letter, i) => ({ letter, key: `${key}-${i}` })).map(
              (item) => (
                <span key={item.key} data-letter="" className={letterClasses[effect]}>
                  {item.letter}
                </span>
              )
            );
            return (
              <span key={key} className="relative inline-block whitespace-nowrap">
                {effect === "weight" ? (
                  // Letters of different weights cannot be kerned, so none are:
                  // pairs would jump the moment the pointer comes near.
                  <span className="[font-kerning:none] [font-variant-ligatures:none]">
                    <span className="invisible [font-weight:var(--proximity-box)]">{part}</span>
                    <span className="-translate-x-1/2 absolute inset-y-0 left-1/2">{letters}</span>
                  </span>
                ) : (
                  letters
                )}
              </span>
            );
          })}
        </span>
      </Comp>
    );
  }
);
ProximityText.displayName = "ProximityText";

export { ProximityText };
