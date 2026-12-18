"use client";

import * as React from "react";

import { ShaderCanvas, type ShaderCanvasProps } from "@/components/ui/shader-canvas";

const TOPOGRAPHY = `
float terrain(vec2 p, float t) {
  return noise(p * 0.9 + vec2(t * 0.10, 0.0), t) * 0.66
    + noise(p * 1.9 - vec2(0.0, t * 0.08), t * 1.2) * 0.26
    + noise(p * 3.8 + 7.0, t * 1.4) * 0.08;
}
vec4 shade(vec2 uv) {
  float aspect = u_resolution.x / u_resolution.y;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  float t = u_time * 0.12;

  vec2 m = p - (u_pointer - 0.5) * vec2(aspect, 1.0);
  float height = terrain(p * u_scale, t) + u_hover * 0.34 * exp(-dot(m, m) * 13.0);

  float v = height * u_lines;
  float px = abs(fract(v - 0.5) - 0.5) / max(fwidth(v), 0.016);
  float index = floor(v + 0.5);
  float major = step(abs(index - 5.0 * floor(index / 5.0 + 0.5)), 0.5);
  float width = u_width * u_ratio * mix(1.0, 1.5, major);
  float line = 1.0 - smoothstep(width * 0.5 - 0.5, width * 0.5 + 0.5, px);

  float edge = mix(1.0, smoothstep(0.0, 0.32, uv.y) * smoothstep(0.0, 0.32, 1.0 - uv.y)
    * smoothstep(0.0, 0.22, uv.x) * smoothstep(0.0, 0.22, 1.0 - uv.x), u_fade);
  float near = u_hover * exp(-dot(m, m) * 9.0);
  float alpha = mix(0.17, 0.62, major) + near * 0.35;
  vec3 color = mix(u_colors[0], u_colors[1], clamp(major + near * 0.8, 0.0, 1.0));
  return vec4(color, line * clamp(alpha, 0.0, 1.0) * edge);
}
`;

export interface TopographyBackgroundProps
  extends Omit<ShaderCanvasProps, "fragment" | "uniforms" | "colors"> {
  /** Two CSS colors: the thin contours, and every fifth one. */
  colors?: [string, string];
  /** Contour lines per unit of height. More lines, steeper-looking ground. */
  lines?: number;
  /** Zoom. Higher values fit more hills in the same space. */
  scale?: number;
  /** Thickness of a thin contour, in CSS pixels. */
  lineWidth?: number;
  /** Dissolve toward the edges of the container. */
  fade?: boolean;
}

/**
 * The contour lines of a landscape that keeps shifting, like a map redrawing
 * itself. The ground rises gently under the pointer.
 *
 * Lines keep an even, antialiased width however steep the ground is. It is a
 * transparent layer: place it first inside an element with `relative
 * isolate`. It stops off screen, accepts `paused`, and is still under
 * reduced motion.
 */
const TopographyBackground = React.forwardRef<HTMLDivElement, TopographyBackgroundProps>(
  (
    {
      colors = ["var(--foreground)", "var(--primary)"],
      lines = 14,
      scale = 1.6,
      lineWidth = 1,
      fade = true,
      offset = 30,
      interactive = true,
      ...props
    },
    ref
  ) => (
    <ShaderCanvas
      ref={ref}
      data-slot="topography-background"
      fragment={TOPOGRAPHY}
      colors={colors}
      uniforms={{ u_lines: lines, u_scale: scale, u_width: lineWidth, u_fade: fade ? 1 : 0 }}
      offset={offset}
      interactive={interactive}
      {...props}
    />
  )
);
TopographyBackground.displayName = "TopographyBackground";

export { TopographyBackground };
