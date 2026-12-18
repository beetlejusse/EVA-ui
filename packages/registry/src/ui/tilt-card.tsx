"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface TiltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Steepest angle in degrees, reached when the pointer is at an edge. */
  max?: number;
  /** Distance of the viewer, in pixels. Smaller is more dramatic. */
  perspective?: number;
  /** Size while the pointer is over the card. 1 is unchanged. */
  scale?: number;
  /** Strength of the light that moves across the surface, from 0 (none) to 1. */
  glare?: number;
  /** Rise toward the pointer instead of turning to face it. */
  reverse?: boolean;
}

export interface TiltLayerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** How far above the surface it floats, in pixels. Negative values sink behind it. */
  depth?: number;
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

const STIFFNESS = 170;
const DAMPING = 19;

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
  if (Math.abs(target - spring.value) > 0.0008 || Math.abs(spring.velocity) > 0.008) return true;
  spring.value = target;
  spring.velocity = 0;
  return false;
}

/**
 * A card that turns in 3D to face the pointer, with a light sliding across
 * its surface.
 *
 * Style it like any card. Wrap content in `TiltLayer` to lift it off the
 * surface. Do not put `overflow-hidden` on the card, because clipping
 * flattens the layers: clip the artwork in an element of its own instead.
 *
 * The motion is a spring that settles flat when the pointer leaves, and at
 * rest there is no transform at all, so text stays crisp. Touch, keyboard,
 * and reduced-motion users get a still card; nothing depends on the effect.
 */
const TiltCard = React.forwardRef<HTMLDivElement, TiltCardProps>(
  (
    {
      className,
      style,
      children,
      max = 10,
      perspective = 900,
      scale = 1.02,
      glare = 0.5,
      reverse = false,
      ...props
    },
    ref
  ) => {
    const cardRef = React.useRef<HTMLDivElement>(null);
    const centerRef = React.useRef<HTMLSpanElement>(null);
    React.useImperativeHandle(ref, () => cardRef.current as HTMLDivElement);
    const reduced = usePrefersReducedMotion();

    React.useEffect(() => {
      const card = cardRef.current;
      const center = centerRef.current;
      if (!card || !center || reduced) return;

      // Position of the light and the lean, -1 to 1 from edge to edge.
      const x: Spring = { value: 0, velocity: 0 };
      const y: Spring = { value: 0, velocity: 0 };
      // 0 at rest, 1 while the pointer is on the card.
      const lift: Spring = { value: 0, velocity: 0 };
      let pointer: { x: number; y: number } | null = null;
      let frame = 0;
      let last = 0;

      const draw = (now: number) => {
        const dt = Math.min(Math.max(now - last, 0) / 1000, 0.1);
        last = now;
        let targetX = 0;
        let targetY = 0;
        if (pointer) {
          // The center stays put however the card leans, so the flat card
          // can be measured mid-turn. Judging the pointer against the leaning
          // shape would make it flicker at the edges.
          const origin = center.getBoundingClientRect();
          targetX = ((pointer.x - origin.left) * 2) / card.offsetWidth;
          targetY = ((pointer.y - origin.top) * 2) / card.offsetHeight;
          if (Math.abs(targetX) > 1 || Math.abs(targetY) > 1) {
            release();
            targetX = 0;
            targetY = 0;
          }
        }
        const moving = [
          advance(x, targetX, dt),
          advance(y, targetY, dt),
          advance(lift, pointer ? 1 : 0, dt),
        ].includes(true);

        card.style.setProperty("--tilt-x", x.value.toFixed(4));
        card.style.setProperty("--tilt-y", y.value.toFixed(4));
        card.style.setProperty("--tilt-lift", lift.value.toFixed(4));
        if (moving) {
          frame = requestAnimationFrame(draw);
        } else {
          frame = 0;
          if (!pointer) delete card.dataset.tilting;
        }
      };

      const wake = () => {
        if (frame) return;
        last = performance.now();
        frame = requestAnimationFrame(draw);
      };
      const track = (event: PointerEvent) => {
        pointer = { x: event.clientX, y: event.clientY };
        wake();
      };
      const grab = (event: PointerEvent) => {
        if (pointer || event.pointerType === "touch") return;
        card.dataset.tilting = "";
        window.addEventListener("pointermove", track, { passive: true });
        track(event);
      };
      const release = () => {
        pointer = null;
        window.removeEventListener("pointermove", track);
        wake();
      };
      const leave = (event: PointerEvent) => {
        // Without a related target the pointer has left the window. Otherwise
        // let the next frame decide whether it is still over the flat card.
        if (event.relatedTarget === null) release();
        else wake();
      };

      card.addEventListener("pointerenter", grab);
      card.addEventListener("pointerleave", leave);
      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("pointermove", track);
        card.removeEventListener("pointerenter", grab);
        card.removeEventListener("pointerleave", leave);
        delete card.dataset.tilting;
      };
    }, [reduced]);

    return (
      <div
        ref={cardRef}
        data-slot="tilt-card"
        className={cn(
          "transform-3d relative",
          "data-tilting:transform-[perspective(var(--tilt-perspective))_rotateX(calc(var(--tilt-y)*var(--tilt-max)*-1))_rotateY(calc(var(--tilt-x)*var(--tilt-max)))_scale(calc(1+var(--tilt-lift)*var(--tilt-grow)))]",
          // The shadow is a plane of its own below the card, so it drifts as the card leans.
          "before:-z-10 before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:opacity-0 before:shadow-[0_28px_44px_-12px_black]",
          "data-tilting:before:transform-[translateZ(-48px)] data-tilting:before:opacity-[calc(var(--tilt-lift)*0.32)] dark:data-tilting:before:opacity-[calc(var(--tilt-lift)*0.6)]",
          className
        )}
        style={
          {
            "--tilt-max": `${reverse ? -max : max}deg`,
            "--tilt-perspective": `${perspective}px`,
            "--tilt-grow": scale - 1,
            "--tilt-glare": glare,
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        <span ref={centerRef} aria-hidden="true" className="absolute top-1/2 left-1/2" />
        {children}
        {glare > 0 ? (
          <span
            aria-hidden="true"
            data-slot="tilt-card-glare"
            className={cn(
              "pointer-events-none absolute inset-0 rounded-[inherit] opacity-[calc(var(--tilt-lift,0)*var(--tilt-glare))]",
              "[--glare-at:calc(50%+var(--tilt-x,0)*50%)_calc(50%+var(--tilt-y,0)*50%)]",
              // Light where the pointer is, shade in the far corner.
              "bg-[radial-gradient(farthest-corner_at_var(--glare-at),color-mix(in_oklab,white_52%,transparent),color-mix(in_oklab,white_26%,transparent)_20%,color-mix(in_oklab,white_8%,transparent)_40%,transparent_58%),radial-gradient(farthest-corner_at_var(--glare-at),transparent_35%,color-mix(in_oklab,black_28%,transparent))]"
            )}
          />
        ) : null}
      </div>
    );
  }
);
TiltCard.displayName = "TiltCard";

/**
 * Part of a `TiltCard` that floats above its surface and shifts against it as
 * the card turns. Flat, at its normal size, while the card is at rest. Nest
 * layers to stack depths.
 */
const TiltLayer = React.forwardRef<HTMLDivElement, TiltLayerProps>(
  ({ className, style, depth = 40, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="tilt-layer"
      className={cn(
        "transform-3d in-data-tilting:transform-[translateZ(calc(var(--tilt-lift)*var(--tilt-depth)))]",
        className
      )}
      style={{ "--tilt-depth": `${depth}px`, ...style } as React.CSSProperties}
      {...props}
    />
  )
);
TiltLayer.displayName = "TiltLayer";

export { TiltCard, TiltLayer };
