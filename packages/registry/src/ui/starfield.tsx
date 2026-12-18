"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface StarfieldProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** `drift` is a slow night sky; `warp` flies through it. */
  mode?: "drift" | "warp";
  /** Stars per 10,000 square pixels. */
  density?: number;
  /** Speed of travel. 1 is the default pace of the mode. */
  speed?: number;
  /** CSS color of the stars. */
  color?: string;
  /** How far the sky shifts with the pointer, in pixels. 0 turns it off. */
  parallax?: number;
  /** Stop moving. Wire it to a pause control. */
  paused?: boolean;
}

interface Star {
  x: number;
  y: number;
  /** 0 is far away, 1 is close. */
  depth: number;
  phase: number;
  trailX: number;
  trailY: number;
}

const TAU = Math.PI * 2;

/** A small seeded generator: the same sky on every visit. */
function randomizer(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A night sky with depth: near stars are larger, brighter, and shift more
 * with the pointer. In `warp` mode the camera flies forward and the stars
 * stretch into streaks.
 *
 * Drawn on one canvas in the theme's foreground color, so it becomes dark
 * specks on a light theme. It is a layer: place it first inside an element
 * with `relative isolate`. It stops off screen, accepts `paused`, and is a
 * still sky under reduced motion.
 */
const Starfield = React.forwardRef<HTMLDivElement, StarfieldProps>(
  (
    {
      className,
      mode = "drift",
      density = 3,
      speed = 1,
      color = "var(--foreground)",
      parallax = 14,
      paused = false,
      ...props
    },
    ref
  ) => {
    const hostRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => hostRef.current as HTMLDivElement);
    const live = React.useRef({ speed, paused });
    const wakeRef = React.useRef<() => void>(() => {});

    React.useEffect(() => {
      live.current = { speed, paused };
      wakeRef.current();
    }, [speed, paused]);

    React.useEffect(() => {
      const host = hostRef.current;
      if (!host) return;
      const canvas = document.createElement("canvas");
      canvas.style.cssText = "display:block;width:100%;height:100%";
      const context = canvas.getContext("2d");
      if (!context) return;
      host.appendChild(canvas);

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      const warp = mode === "warp";
      let width = 0;
      let height = 0;
      let stars: Star[] = [];
      let ink = "";
      let frame = 0;
      let last = 0;
      let time = 0;
      let visible = true;
      const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

      const readInk = () => {
        const probe = document.createElement("span");
        probe.style.cssText = `display:none;color:${color}`;
        host.appendChild(probe);
        ink = getComputedStyle(probe).color;
        probe.remove();
      };

      const populate = () => {
        const random = randomizer(7);
        const count = Math.min(1600, Math.round((width * height * density) / 10000));
        stars = Array.from({ length: count }, () => ({
          // Warp stars live in a cube around the camera, drift stars on the plane.
          x: warp ? random() * 2 - 1 : random() * width,
          y: warp ? random() * 2 - 1 : random() * height,
          depth: warp ? random() * 0.95 + 0.05 : random() ** 2.4,
          phase: random() * TAU,
          trailX: Number.NaN,
          trailY: Number.NaN,
        }));
      };

      const drawDrift = (dt: number) => {
        for (const star of stars) {
          const pace = (2 + star.depth * 16) * live.current.speed;
          star.x -= pace * dt;
          star.y += pace * 0.22 * dt;
          if (star.x < -4) star.x += width + 8;
          if (star.y > height + 4) star.y -= height + 8;
          const x = star.x + pointer.x * parallax * (0.2 + star.depth);
          const y = star.y + pointer.y * parallax * (0.2 + star.depth);
          const twinkle = 0.72 + 0.28 * Math.sin(time * (0.8 + star.depth) + star.phase);
          context.globalAlpha = (0.22 + star.depth * 0.78) * twinkle;
          context.beginPath();
          context.arc(x, y, 0.45 + star.depth * 1.15, 0, TAU);
          context.fill();
        }
      };

      const drawWarp = (dt: number, moving: boolean) => {
        const reach = Math.max(width, height) * 0.5;
        const centerX = width / 2 + pointer.x * parallax * 3;
        const centerY = height / 2 + pointer.y * parallax * 3;
        context.lineCap = "round";
        for (const star of stars) {
          if (moving) star.depth -= dt * 0.22 * live.current.speed;
          let x = centerX + (star.x / star.depth) * reach * 0.5;
          let y = centerY + (star.y / star.depth) * reach * 0.5;
          const gone =
            star.depth <= 0.02 || x < -80 || x > width + 80 || y < -80 || y > height + 80;
          if (gone && moving) {
            star.depth = 1;
            x = centerX + star.x * reach * 0.5;
            y = centerY + star.y * reach * 0.5;
            star.trailX = Number.NaN;
          }
          const near = 1 - star.depth;
          const fromX = Number.isNaN(star.trailX) ? x : star.trailX;
          const fromY = Number.isNaN(star.trailY) ? y : star.trailY;
          context.globalAlpha = Math.min(1, near * near * 1.25 + 0.05);
          context.lineWidth = 0.6 + near * 1.7;
          context.beginPath();
          // Stretch the streak past the last frame, more the closer the star.
          context.moveTo(x + (fromX - x) * (1 + near * 5) - 0.01, y + (fromY - y) * (1 + near * 5));
          context.lineTo(x, y);
          context.stroke();
          star.trailX = x;
          star.trailY = y;
        }
      };

      const draw = (now: number) => {
        frame = 0;
        const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
        last = now;
        const moving = !live.current.paused && !reducedMotion.matches;
        if (moving) time += dt;
        pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-dt * 4));
        pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-dt * 4));

        context.clearRect(0, 0, width, height);
        context.fillStyle = ink;
        context.strokeStyle = ink;
        if (warp) drawWarp(dt, moving);
        else drawDrift(moving ? dt : 0);
        context.globalAlpha = 1;

        if (moving && visible) frame = requestAnimationFrame(draw);
        else last = 0;
      };
      const wake = () => {
        if (!frame && visible) frame = requestAnimationFrame(draw);
      };
      wakeRef.current = wake;

      const resize = () => {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        width = host.clientWidth;
        height = host.clientHeight;
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        populate();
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
      const onMove = (event: PointerEvent) => {
        if (event.pointerType === "touch" || reducedMotion.matches) return;
        const rect = host.getBoundingClientRect();
        pointer.tx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * -2 + 1));
        pointer.ty = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * -2 + 1));
      };

      readInk();
      resizes.observe(host);
      sightings.observe(host);
      themes.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class", "style", "data-theme"],
      });
      reducedMotion.addEventListener("change", wake);
      if (parallax > 0) window.addEventListener("pointermove", onMove, { passive: true });

      return () => {
        cancelAnimationFrame(frame);
        wakeRef.current = () => {};
        resizes.disconnect();
        sightings.disconnect();
        themes.disconnect();
        reducedMotion.removeEventListener("change", wake);
        window.removeEventListener("pointermove", onMove);
        canvas.remove();
      };
    }, [mode, density, color, parallax]);

    return (
      <div
        ref={hostRef}
        aria-hidden="true"
        data-slot="starfield"
        className={cn(
          "-z-10 pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]",
          className
        )}
        {...props}
      />
    );
  }
);
Starfield.displayName = "Starfield";

export { Starfield };
