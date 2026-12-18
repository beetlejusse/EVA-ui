"use client";

import { Slot } from "@radix-ui/react-slot";
import * as React from "react";

import { cn } from "@/lib/utils";

export interface MagneticProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Share of the distance to the pointer that the child covers, from 0 to 1. */
  strength?: number;
  /** How far past its edges the pull starts, in pixels. */
  range?: number;
  /** Move the child element itself (Radix `Slot`) instead of a `<div>` around it. */
  asChild?: boolean;
}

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

// Loose enough to swing past once or twice when the pointer lets go.
const STIFFNESS = 210;
const DAMPING = 15;

interface Spring {
  value: number;
  velocity: number;
}

/** Move a spring `dt` seconds closer to `target`. Returns false once it is at rest there. */
function advance(spring: Spring, target: number, dt: number) {
  // Short fixed steps: stable, and the same feel at 60 and 144 Hz.
  for (let left = dt; left > 0; left -= 0.004) {
    const step = Math.min(left, 0.004);
    spring.velocity += ((target - spring.value) * STIFFNESS - spring.velocity * DAMPING) * step;
    spring.value += spring.velocity * step;
  }
  if (Math.abs(target - spring.value) > 0.05 || Math.abs(spring.velocity) > 0.5) return true;
  spring.value = target;
  spring.velocity = 0;
  return false;
}

/**
 * Pulls its child toward the pointer, from a little outside its edge, and
 * lets it spring back.
 *
 * The pull grows as the pointer gets closer, so there is no jump at the edge
 * of the field, and the child never leaves the pointer it is following. The
 * current offset is available inside as `--magnetic-x` and `--magnetic-y`, to
 * move a label or icon a little further than its background. It listens only
 * while on screen. Touch, keyboard, and reduced-motion users get a still
 * element that works the same.
 */
const Magnetic = React.forwardRef<HTMLDivElement, MagneticProps>(
  ({ className, strength = 0.35, range = 60, asChild = false, ...props }, ref) => {
    const hostRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => hostRef.current as HTMLDivElement);
    const reduced = usePrefersReducedMotion();

    React.useEffect(() => {
      const node = hostRef.current;
      if (!node || reduced) return;

      const x: Spring = { value: 0, velocity: 0 };
      const y: Spring = { value: 0, velocity: 0 };
      let pointer: { x: number; y: number } | null = null;
      let frame = 0;
      let last = 0;

      const draw = (now: number) => {
        const dt = Math.min(Math.max(now - last, 0) / 1000, 0.1);
        last = now;
        let targetX = 0;
        let targetY = 0;
        if (pointer) {
          // The box moves with the pull: take the offset off to find home.
          const box = node.getBoundingClientRect();
          const dx = pointer.x - (box.left - x.value + box.width / 2);
          const dy = pointer.y - (box.top - y.value + box.height / 2);
          const gap = Math.hypot(
            Math.max(Math.abs(dx) - box.width / 2, 0),
            Math.max(Math.abs(dy) - box.height / 2, 0)
          );
          const near = Math.max(0, 1 - gap / Math.max(range, 1));
          const pull = near * near * (3 - 2 * near) * strength;
          targetX = dx * pull;
          targetY = dy * pull;
        }
        const moving = [advance(x, targetX, dt), advance(y, targetY, dt)].includes(true);

        // At rest there is no transform at all, so text stays crisp.
        if (moving || targetX !== 0 || targetY !== 0) {
          node.dataset.pulled = "";
          node.style.setProperty("--magnetic-x", `${x.value.toFixed(2)}px`);
          node.style.setProperty("--magnetic-y", `${y.value.toFixed(2)}px`);
        } else if (node.dataset.pulled !== undefined) {
          rest();
        }
        frame = moving ? requestAnimationFrame(draw) : 0;
      };

      const rest = () => {
        delete node.dataset.pulled;
        node.style.removeProperty("--magnetic-x");
        node.style.removeProperty("--magnetic-y");
      };
      const wake = () => {
        if (frame) return;
        last = performance.now();
        frame = requestAnimationFrame(draw);
      };
      const move = (event: PointerEvent) => {
        if (event.pointerType === "touch") return;
        pointer = { x: event.clientX, y: event.clientY };
        wake();
      };
      const release = () => {
        pointer = null;
        wake();
      };

      const root = document.documentElement;
      const observer = new IntersectionObserver((entries) => {
        if (entries.at(-1)?.isIntersecting) {
          window.addEventListener("pointermove", move, { passive: true });
          root.addEventListener("pointerleave", release);
        } else {
          window.removeEventListener("pointermove", move);
          root.removeEventListener("pointerleave", release);
          release();
        }
      });
      observer.observe(node);
      return () => {
        observer.disconnect();
        window.removeEventListener("pointermove", move);
        root.removeEventListener("pointerleave", release);
        cancelAnimationFrame(frame);
        rest();
      };
    }, [strength, range, reduced]);

    const Comp = asChild ? Slot : "div";

    return (
      <Comp
        ref={hostRef}
        data-slot="magnetic"
        className={cn(
          !asChild && "inline-block",
          "data-pulled:transform-[translate(var(--magnetic-x),var(--magnetic-y))]",
          // The spring is the transition: a child that also eases its transform would lag behind.
          "data-pulled:transition-[color,background-color,border-color,box-shadow,opacity]",
          className
        )}
        {...props}
      />
    );
  }
);
Magnetic.displayName = "Magnetic";

export { Magnetic };
