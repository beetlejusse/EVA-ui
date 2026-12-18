"use client";

import * as React from "react";

import { ShaderCanvas, type ShaderCanvasProps } from "@/components/ui/shader-canvas";

const DITHER = `
float threshold(ivec2 cell) {
  int x = cell.x & 7;
  int y = cell.y & 7;
  int v = 0;
  for (int i = 0; i < 3; i++) {
    v |= (((x ^ y) >> i) & 1) << (2 * (2 - i) + 1);
    v |= ((y >> i) & 1) << (2 * (2 - i));
  }
  return (float(v) + 0.5) / 64.0;
}
float swell(float x, float t, float seed) {
  return noise(vec2(x * 0.9 + seed, seed), t) * 0.30 + noise(vec2(x * 2.1 - seed, seed * 2.0), t * 1.4) * 0.10;
}
vec4 shade(vec2 uv) {
  float size = max(1.0, floor(u_cell * u_ratio + 0.5));
  ivec2 cell = ivec2(floor(gl_FragCoord.xy / size));
  vec2 q = (vec2(cell) + 0.5) * size / u_resolution;
  float aspect = u_resolution.x / u_resolution.y;
  float x = q.x * aspect;
  float t = u_time * 0.35;

  float back = smoothstep(0.40, -0.16, q.y - u_level - swell(x * 0.8, t * 0.8, 5.0) - 0.06);
  float front = smoothstep(0.42, -0.10, q.y - u_level - swell(x, t, 1.0) + 0.16);
  float clouds = fbm(vec2(x * 1.6 - t * 0.12, q.y * 2.2), t) * 0.22;

  vec2 m = (q - u_pointer) * vec2(aspect, 1.0);
  float light = u_hover * 0.5 * exp(-dot(m, m) * 16.0);

  float limit = threshold(cell);
  float near = step(limit, clamp(front * 0.92 + clouds * front + light * front, 0.0, 0.97));
  float far = step(limit, clamp(back * 0.55 + clouds * back + light, 0.0, 0.92));
  float a = max(near, far * 0.55);
  return vec4(mix(u_colors[1], u_colors[0], near), a * u_strength);
}
`;

export interface DitherBackgroundProps
  extends Omit<ShaderCanvasProps, "fragment" | "uniforms" | "colors"> {
  /** Two CSS colors: the near wave and the far one. */
  colors?: [string, string];
  /** Size of one dither cell, in CSS pixels. */
  cell?: number;
  /** Height of the waterline, from 0 (bottom) to 1 (top). */
  level?: number;
  /** Opacity of the pattern, from 0 to 1. */
  strength?: number;
}

/**
 * Slow swells rendered with an ordered dither: every tone is made of whole
 * pixels that are either on or off.
 *
 * The pattern is transparent between the pixels, so it sits on any surface,
 * and its two colors default to the primary color. Cells snap to the
 * display's pixels to stay crisp. It is a layer: place it first inside an
 * element with `relative isolate`. It stops off screen, accepts `paused`,
 * and is still under reduced motion.
 */
const DitherBackground = React.forwardRef<HTMLDivElement, DitherBackgroundProps>(
  (
    {
      colors = ["var(--primary)", "color-mix(in oklab, var(--primary) 70%, var(--foreground))"],
      cell = 3,
      level = 0.3,
      strength = 0.9,
      offset = 8,
      interactive = true,
      ...props
    },
    ref
  ) => (
    <ShaderCanvas
      ref={ref}
      data-slot="dither-background"
      fragment={DITHER}
      colors={colors}
      uniforms={{ u_cell: cell, u_level: level, u_strength: strength }}
      offset={offset}
      interactive={interactive}
      {...props}
    />
  )
);
DitherBackground.displayName = "DitherBackground";

export { DitherBackground };
