"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface DotGridProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Distance between dots, in pixels. */
  gap?: number;
  /** Diameter of a resting dot, in pixels. */
  size?: number;
  /** CSS color of the resting dots. */
  color?: string;
  /** CSS color the dots take near the pointer. */
  activeColor?: string;
  /** Reach of the pointer, in pixels. */
  radius?: number;
  /** How far dots give way to the pointer, in pixels. 0 keeps them in place. */
  push?: number;
  /** Send a ring through the grid when its container is pressed. */
  ripple?: boolean;
}

interface Ring {
  x: number;
  y: number;
  age: number;
}

const TAU = Math.PI * 2;
/** Speed (px per second), life (seconds) and half width (px) of a pressed ring. */
const RING = { speed: 620, life: 1.3, width: 70 };

/**
 * A field of dots that lights up and gives way around the pointer, and
 * carries a ring outward when pressed.
 *
 * Drawn on one canvas, in the theme's colors, and idle whenever nothing
 * moves. It is a layer that ignores the pointer itself: place it first inside
 * an element with `relative isolate`. Under reduced motion the dots light up
 * but stay where they are.
 */
const DotGrid = React.forwardRef<HTMLDivElement, DotGridProps>(
  (
    {
      className,
      gap = 24,
      size = 2,
      color = "color-mix(in oklab, var(--foreground) 22%, transparent)",
      activeColor = "var(--primary)",
      radius = 150,
      push = 9,
      ripple = true,
      ...props
    },
    ref
  ) => {
    const hostRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => hostRef.current as HTMLDivElement);

    React.useEffect(() => {
      const host = hostRef.current;
      if (!host) return;
      const canvas = document.createElement("canvas");
      canvas.style.cssText = "display:block;width:100%;height:100%";
      const context = canvas.getContext("2d");
      if (!context) return;
      host.appendChild(canvas);

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      let width = 0;
      let height = 0;
      let columns = 0;
      let rows = 0;
      // Per dot: offset x, offset y, velocity x, velocity y, light.
      let state = new Float32Array(0);
      let ink = { rest: "", active: "" };
      let rings: Ring[] = [];
      const pointer = { x: 0, y: 0, inside: false };
      let frame = 0;
      let last = 0;
      let visible = true;

      const readInk = () => {
        const probe = document.createElement("span");
        probe.style.display = "none";
        host.appendChild(probe);
        const read = (value: string) => {
          probe.style.color = value;
          return getComputedStyle(probe).color;
        };
        ink = { rest: read(color), active: read(activeColor) };
        probe.remove();
      };

      const draw = (now: number) => {
        frame = 0;
        const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
        last = now;
        const still = reducedMotion.matches;
        rings = rings.filter((ring) => {
          ring.age += dt;
          return ring.age < RING.life;
        });

        const originX = (width - (columns - 1) * gap) / 2;
        const originY = (height - (rows - 1) * gap) / 2;
        const follow = 1 - Math.exp(-dt * 10);
        const lit: number[] = [];
        let awake = rings.length > 0;

        context.clearRect(0, 0, width, height);
        context.fillStyle = ink.rest;
        context.beginPath();
        for (let i = 0; i < columns * rows; i++) {
          const k = i * 5;
          const x = originX + (i % columns) * gap;
          const y = originY + Math.floor(i / columns) * gap;
          let targetX = 0;
          let targetY = 0;
          let light = 0;

          if (pointer.inside) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const distance = Math.hypot(dx, dy);
            if (distance < radius) {
              const near = 1 - distance / radius;
              light = near * near * (3 - 2 * near);
              if (!still && distance > 0) {
                targetX = (dx / distance) * light * push;
                targetY = (dy / distance) * light * push;
              }
            }
          }
          for (const ring of rings) {
            const dx = x - ring.x;
            const dy = y - ring.y;
            const distance = Math.hypot(dx, dy);
            const offset = Math.abs(distance - ring.age * RING.speed);
            if (offset < RING.width) {
              const wave = (1 - offset / RING.width) ** 2 * (1 - ring.age / RING.life);
              light = Math.max(light, wave);
              if (!still && distance > 0) {
                targetX += (dx / distance) * wave * push * 1.4;
                targetY += (dy / distance) * wave * push * 1.4;
              }
            }
          }

          // A lightly damped spring for position, plain easing for light.
          const ox = state[k] ?? 0;
          const oy = state[k + 1] ?? 0;
          const vx = ((state[k + 2] ?? 0) + (targetX - ox) * 190 * dt) * Math.exp(-dt * 15);
          const vy = ((state[k + 3] ?? 0) + (targetY - oy) * 190 * dt) * Math.exp(-dt * 15);
          const glow = (state[k + 4] ?? 0) + (light - (state[k + 4] ?? 0)) * follow;
          state[k] = ox + vx * dt;
          state[k + 1] = oy + vy * dt;
          state[k + 2] = vx;
          state[k + 3] = vy;
          state[k + 4] = glow;
          if (Math.abs(vx) + Math.abs(vy) > 0.4 || Math.abs(light - glow) > 0.004) awake = true;

          const px = x + (state[k] ?? 0);
          const py = y + (state[k + 1] ?? 0);
          context.moveTo(px + size / 2, py);
          context.arc(px, py, size / 2, 0, TAU);
          if (glow > 0.01) lit.push(px, py, glow);
        }
        context.fill();

        context.fillStyle = ink.active;
        for (let i = 0; i < lit.length; i += 3) {
          const glow = lit[i + 2] ?? 0;
          context.globalAlpha = Math.min(1, glow * 1.2);
          context.beginPath();
          context.arc(lit[i] ?? 0, lit[i + 1] ?? 0, (size / 2) * (1 + glow * 0.9), 0, TAU);
          context.fill();
        }
        context.globalAlpha = 1;

        if (awake && visible) frame = requestAnimationFrame(draw);
        else last = 0;
      };
      const wake = () => {
        if (!frame && visible) frame = requestAnimationFrame(draw);
      };

      const resize = () => {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        width = host.clientWidth;
        height = host.clientHeight;
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        columns = Math.floor(width / gap) + 1;
        rows = Math.floor(height / gap) + 1;
        state = new Float32Array(columns * rows * 5);
        wake();
      };
      const resizes = new ResizeObserver(resize);
      const sightings = new IntersectionObserver((entries) => {
        visible = entries[entries.length - 1]?.isIntersecting ?? true;
        wake();
      });
      const themes = new MutationObserver(() => {
        readInk();
        wake();
      });

      const locate = (event: PointerEvent) => {
        const rect = host.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        return { x, y, inside: x >= 0 && y >= 0 && x <= rect.width && y <= rect.height };
      };
      const onMove = (event: PointerEvent) => {
        if (event.pointerType === "touch") return;
        const was = pointer.inside;
        Object.assign(pointer, locate(event));
        if (pointer.inside || was) wake();
      };
      const onLeave = () => {
        pointer.inside = false;
        wake();
      };
      const onPress = (event: PointerEvent) => {
        const spot = locate(event);
        if (!spot.inside) return;
        rings.push({ x: spot.x, y: spot.y, age: 0 });
        wake();
      };

      readInk();
      resize();
      resizes.observe(host);
      sightings.observe(host);
      themes.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class", "style", "data-theme"],
      });
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      if (ripple) window.addEventListener("pointerdown", onPress, { passive: true });

      return () => {
        cancelAnimationFrame(frame);
        resizes.disconnect();
        sightings.disconnect();
        themes.disconnect();
        window.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", onLeave);
        window.removeEventListener("pointerdown", onPress);
        canvas.remove();
      };
    }, [gap, size, color, activeColor, radius, push, ripple]);

    return (
      <div
        ref={hostRef}
        aria-hidden="true"
        data-slot="dot-grid"
        className={cn(
          "-z-10 pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]",
          className
        )}
        {...props}
      />
    );
  }
);
DotGrid.displayName = "DotGrid";

export { DotGrid };
