"use client";

import { Slot } from "@radix-ui/react-slot";
import * as React from "react";

import { cn } from "@/lib/utils";

interface SpotlightOptions {
  /** Diameter of the light, in pixels. */
  size?: number;
  /** Color of the light. Any CSS color. */
  color?: string;
  /** Strength of the light. 1 is the tuned default, 0 turns it off. */
  intensity?: number;
  /** Render as the child element (Radix `Slot`) instead of a `<div>`. */
  asChild?: boolean;
}

export interface SpotlightCardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "color">,
    SpotlightOptions {}

export interface SpotlightGroupProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "color">,
    SpotlightOptions {}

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

/** How quickly the light catches up with the pointer, per second. */
const FOLLOW = 18;

/**
 * Follows the pointer over `host` and gives every card its position, relative
 * to that card. One loop serves them all, and it stops once the light has
 * caught up.
 */
function useLight(
  hostRef: React.RefObject<HTMLElement | null>,
  cards: Set<HTMLElement>,
  enabled: boolean
) {
  const reduced = usePrefersReducedMotion();

  React.useEffect(() => {
    const host = hostRef.current;
    if (!host || !enabled || reduced) return;

    const pointer = { x: 0, y: 0 };
    const light = { x: 0, y: 0 };
    let lit = false;
    let frame = 0;
    let last = 0;

    const draw = (now: number) => {
      const dt = Math.min(Math.max(now - last, 0) / 1000, 0.1);
      last = now;
      const step = 1 - Math.exp(-dt * FOLLOW);
      light.x += (pointer.x - light.x) * step;
      light.y += (pointer.y - light.y) * step;
      const settled = Math.hypot(pointer.x - light.x, pointer.y - light.y) < 0.25;

      // Measure every card before writing to any, so a frame lays out once.
      const boxes = Array.from(cards, (card) => [card, card.getBoundingClientRect()] as const);
      for (const [card, box] of boxes) {
        card.style.setProperty("--pointer-x", `${(light.x - box.left).toFixed(1)}px`);
        card.style.setProperty("--pointer-y", `${(light.y - box.top).toFixed(1)}px`);
      }
      frame = settled ? 0 : requestAnimationFrame(draw);
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      if (!lit) {
        // Switch on under the pointer instead of sweeping in from the last spot.
        lit = true;
        light.x = pointer.x;
        light.y = pointer.y;
        host.style.setProperty("--spotlight-on", "1");
      }
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };
    const leave = () => {
      lit = false;
      host.style.removeProperty("--spotlight-on");
    };

    host.addEventListener("pointermove", move, { passive: true });
    host.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      leave();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
    };
  }, [hostRef, cards, enabled, reduced]);
}

/** Full strength at the center, following a bell curve outward: two stops would leave an edge. */
const FALLOFF = [1, 0.87, 0.58, 0.29, 0.1, 0.02, 0];

function pool(radius: string, strength: string) {
  const stops = FALLOFF.map((share, index) => {
    const at = ((index / (FALLOFF.length - 1)) * 100).toFixed(1);
    return `color-mix(in oklab, var(--spotlight-color, var(--primary)) calc(${strength} * ${share}), transparent) ${at}%`;
  });
  return `radial-gradient(circle calc(var(--spotlight-size, 360px) * ${radius}) at var(--spotlight-x) var(--spotlight-y), ${stops.join(", ")})`;
}

const lightVars = {
  "--spotlight-surface": pool("0.5", "var(--spotlight-intensity, 1) * var(--spotlight-fill)"),
  "--spotlight-edge": pool("0.75", "var(--spotlight-intensity, 1) * 100%"),
};

function optionVars({ size, color, intensity }: SpotlightOptions) {
  return {
    ...(size === undefined ? null : { "--spotlight-size": `${size}px` }),
    ...(color === undefined ? null : { "--spotlight-color": color }),
    ...(intensity === undefined ? null : { "--spotlight-intensity": intensity }),
  };
}

/** Lets a card hand itself to the group. Null outside a group. */
const SpotlightGroupContext = React.createContext<((card: HTMLElement) => () => void) | null>(null);

/**
 * A surface with a soft light under the pointer, and a border that brightens
 * where the light touches it.
 *
 * On its own it follows the pointer by itself; inside a `SpotlightGroup` it
 * shares one light with its neighbors. Keyboard focus inside the card lights
 * it from the center, and so does hovering under reduced motion, where the
 * light does not travel. Touch leaves it unlit. The light is decoration:
 * never let it carry the hover state of a control on its own.
 */
const SpotlightCard = React.forwardRef<HTMLDivElement, SpotlightCardProps>(
  ({ className, style, size, color, intensity, asChild = false, ...props }, ref) => {
    const cardRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => cardRef.current as HTMLDivElement);
    const join = React.useContext(SpotlightGroupContext);
    const [own] = React.useState(() => new Set<HTMLElement>());
    useLight(cardRef, own, join === null);

    React.useEffect(() => {
      const card = cardRef.current;
      if (!card) return;
      if (join) return join(card);
      own.add(card);
      return () => {
        own.delete(card);
      };
    }, [join, own]);

    const Comp = asChild ? Slot : "div";

    return (
      <Comp
        ref={cardRef}
        data-slot="spotlight-card"
        className={cn(
          "relative isolate rounded-xl border bg-card p-6 text-card-foreground",
          "outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
          "[--spotlight-fill:11%] dark:[--spotlight-fill:17%]",
          "[--spotlight-x:var(--pointer-x,50%)] [--spotlight-y:var(--pointer-y,50%)]",
          // Lit from the center: focus anywhere inside, or hover without motion.
          "focus-visible:[--spotlight-on:1] focus-visible:[--spotlight-x:50%] focus-visible:[--spotlight-y:50%]",
          "has-focus-visible:[--spotlight-on:1] has-focus-visible:[--spotlight-x:50%] has-focus-visible:[--spotlight-y:50%]",
          "motion-reduce:hover:[--spotlight-on:1]",
          // The surface, behind the content.
          "before:-z-10 before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:bg-(image:--spotlight-surface)",
          "before:opacity-[var(--spotlight-on,0)] before:transition-opacity before:duration-500 before:ease-out",
          // The border: the same light, with everything but a 1px ring masked away.
          "after:-inset-px after:pointer-events-none after:absolute after:rounded-[inherit] after:bg-(image:--spotlight-edge) after:p-px",
          "after:[mask-clip:content-box,border-box] after:[mask-composite:exclude] after:[mask-image:linear-gradient(black,black),linear-gradient(black,black)]",
          "after:opacity-[var(--spotlight-on,0)] after:transition-opacity after:duration-500 after:ease-out",
          className
        )}
        style={
          {
            ...lightVars,
            ...optionVars({ size, color, intensity }),
            ...style,
          } as React.CSSProperties
        }
        {...props}
      />
    );
  }
);
SpotlightCard.displayName = "SpotlightCard";

/**
 * Shares one light between the `SpotlightCard`s inside it, so the borders of
 * neighboring cards glow as the pointer passes between them.
 *
 * `size`, `color`, and `intensity` set here apply to every card; a card can
 * still set its own. Cards can sit at any depth inside the group.
 */
const SpotlightGroup = React.forwardRef<HTMLDivElement, SpotlightGroupProps>(
  ({ className, style, size, color, intensity, asChild = false, ...props }, ref) => {
    const groupRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => groupRef.current as HTMLDivElement);
    const [cards] = React.useState(() => new Set<HTMLElement>());
    useLight(groupRef, cards, true);

    const join = React.useCallback(
      (card: HTMLElement) => {
        cards.add(card);
        return () => {
          cards.delete(card);
        };
      },
      [cards]
    );
    const Comp = asChild ? Slot : "div";

    return (
      <SpotlightGroupContext.Provider value={join}>
        <Comp
          ref={groupRef}
          data-slot="spotlight-group"
          className={cn(className)}
          style={{ ...optionVars({ size, color, intensity }), ...style } as React.CSSProperties}
          {...props}
        />
      </SpotlightGroupContext.Provider>
    );
  }
);
SpotlightGroup.displayName = "SpotlightGroup";

export { SpotlightCard, SpotlightGroup };
