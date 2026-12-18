"use client";

import * as React from "react";

import { ShaderCanvas, type ShaderCanvasProps } from "@/components/ui/shader-canvas";
import { cn } from "@/lib/utils";

const AURORA = `
vec2 curtain(vec2 p, float t, float seed, float height) {
  float sway = noise(vec2(p.x * 0.6 + seed, 0.0), t) + noise(vec2(p.x * 1.7 - seed, 4.0), t * 1.3) * 0.35;
  float edge = height + noise(vec2(p.x * 0.75 + seed * 2.0, 9.0), t * 0.8) * 0.24;
  float above = p.y - edge;
  float tail = exp(-max(above, 0.0) * 3.1);
  float rim = exp(-pow((above - 0.05) * 11.0, 2.0));
  float body = smoothstep(-0.03, 0.07, above) * (tail * 0.75 + rim * 0.55);
  float broad = 0.5 + 0.5 * noise(vec2(p.x * 4.5 + sway * 3.2 + seed, above * 0.4), t * 1.7);
  float fine = 0.5 + 0.5 * noise(vec2(p.x * 19.0 + sway * 9.0, seed), t * 2.6);
  float rays = mix(0.28, 1.25, broad * broad * (3.0 - 2.0 * broad)) * mix(0.72, 1.1, fine);
  return vec2(clamp(above * 1.9, 0.0, 1.0), max(body * rays, 0.0));
}
vec4 shade(vec2 uv) {
  vec2 p = vec2(uv.x * u_resolution.x / u_resolution.y, uv.y);
  p.x += (u_pointer.x - 0.5) * 0.14 * u_hover;
  float t = u_time * 0.2;
  vec2 far = curtain(p * vec2(0.8, 1.0), t * 0.8, 11.0, 0.56);
  vec2 near = curtain(p, t, 3.0, 0.34);
  vec3 farColor = mixLab(u_colors[1], u_colors[2], far.x);
  vec3 nearColor = mixLab(u_colors[0], u_colors[1], near.x);
  float back = far.y * 0.6 * (1.0 - clamp(near.y, 0.0, 1.0) * 0.6);
  float a = near.y + back;
  vec3 color = mixLab(farColor, nearColor, near.y / max(a, 0.001));
  color += max(a - 0.85, 0.0) * 0.35;
  a = 1.0 - exp(-a * 1.35);
  a += (hash(gl_FragCoord.xy) - 0.5) * 0.04 * a;
  return vec4(min(color, 1.0), clamp(a * u_strength, 0.0, 1.0));
}
`;

const DEFAULT_COLORS: [string, string, string] = [
  "var(--primary)",
  "color-mix(in oklab, var(--primary) 65%, oklch(0.78 0.14 220))",
  "color-mix(in oklab, var(--primary) 60%, oklch(0.6 0.22 340))",
];

export interface AuroraBackgroundProps
  extends Omit<ShaderCanvasProps, "fragment" | "uniforms" | "colors"> {
  /** Three CSS colors: the bright lower edge, the body, and the far curtain. */
  colors?: [string, string, string];
  /** Opacity of the light, from 0 to 1. */
  strength?: number;
}

/**
 * Curtains of northern light, hanging from the top of their container and
 * folding slowly.
 *
 * The colors default to your primary color and two neighbors mixed from it,
 * so the aurora follows the theme. It is a layer: place it first inside an
 * element with `relative isolate`. It stops rendering off screen, accepts
 * `paused`, and holds a still frame under reduced motion (see `ShaderCanvas`).
 */
const AuroraBackground = React.forwardRef<HTMLDivElement, AuroraBackgroundProps>(
  (
    {
      className,
      colors = DEFAULT_COLORS,
      strength = 1,
      pixelRatio = 0.6,
      offset = 12,
      interactive = true,
      ...props
    },
    ref
  ) => (
    <ShaderCanvas
      ref={ref}
      data-slot="aurora-background"
      fragment={AURORA}
      colors={colors}
      uniforms={{ u_strength: strength }}
      pixelRatio={pixelRatio}
      offset={offset}
      interactive={interactive}
      className={cn(className)}
      {...props}
    />
  )
);
AuroraBackground.displayName = "AuroraBackground";

export { AuroraBackground };
