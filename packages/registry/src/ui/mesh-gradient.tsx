"use client";

import * as React from "react";

import { ShaderCanvas, type ShaderCanvasProps } from "@/components/ui/shader-canvas";

const MESH = `
vec4 shade(vec2 uv) {
  float aspect = u_resolution.x / u_resolution.y;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  float t = u_time * 0.16;

  vec2 m = (u_pointer - 0.5) * vec2(aspect, 1.0);
  vec2 toward = p - m;
  p -= toward * 0.45 * u_hover * exp(-dot(toward, toward) * 5.0);

  vec2 bend = vec2(noise(p * 1.1 + 3.0, t), noise(p * 1.1 + 17.0, t));
  p += bend * u_warp;
  bend = vec2(noise(p * 2.0 - 5.0, t * 1.3), noise(p * 2.0 + 9.0, t * 1.3));
  p += bend * u_warp * 0.45;

  vec2 anchors[4];
  anchors[0] = vec2(sin(t * 1.1) * 0.35 - 0.30 * aspect, cos(t * 0.9) * 0.22 + 0.22);
  anchors[1] = vec2(cos(t * 0.8) * 0.30 + 0.32 * aspect, sin(t * 1.2) * 0.20 + 0.26);
  anchors[2] = vec2(sin(t * 0.7 + 2.0) * 0.40 + 0.18 * aspect, cos(t * 1.1 + 1.0) * 0.18 - 0.28);
  anchors[3] = vec2(cos(t * 0.6 + 4.0) * 0.35 - 0.24 * aspect, sin(t * 0.8 + 3.0) * 0.20 - 0.30);

  vec3 lab = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 4; i++) {
    vec2 d = (p - anchors[i]) * vec2(0.8, 1.0);
    float weight = pow(0.09 / (dot(d, d) + 0.09), 2.4);
    lab += toLab(u_colors[i]) * weight;
    total += weight;
  }
  lab /= max(total, 0.0001);
  lab.x += noise(p * 1.7 + bend * 1.5, t * 1.4) * 0.07;
  vec3 color = fromLab(lab);
  color += (hash(gl_FragCoord.xy) - 0.5) * u_grain;
  return vec4(clamp(color, 0.0, 1.0), 1.0);
}
`;

const DEFAULT_COLORS: [string, string, string, string] = [
  "var(--primary)",
  "color-mix(in oklab, var(--primary) 42%, oklch(0.74 0.17 20))",
  "color-mix(in oklab, var(--primary) 50%, oklch(0.78 0.13 225))",
  "color-mix(in oklab, var(--primary) 22%, var(--background))",
];

export interface MeshGradientProps
  extends Omit<ShaderCanvasProps, "fragment" | "uniforms" | "colors"> {
  /** Four CSS colors: top left, top right, bottom right, bottom left. They drift from there. */
  colors?: [string, string, string, string];
  /** How far the colors fold into each other, from 0 (soft blobs) to 1. */
  warp?: number;
  /** Amount of film grain, from 0 to about 0.2. Hides banding in dark gradients. */
  grain?: number;
}

/**
 * Four colors melting into each other, with a little grain.
 *
 * The blend happens in OKLab, so neighbors meet in a clean color instead of
 * grey. The colors default to the primary color and its neighbors and follow
 * the theme. An opaque layer: place it first inside an element with
 * `relative isolate`, and check the contrast of text you put over it. It
 * stops off screen, accepts `paused`, and is still under reduced motion.
 */
const MeshGradient = React.forwardRef<HTMLDivElement, MeshGradientProps>(
  (
    {
      colors = DEFAULT_COLORS,
      warp = 0.5,
      grain = 0.07,
      pixelRatio = 1,
      offset = 20,
      interactive = true,
      ...props
    },
    ref
  ) => (
    <ShaderCanvas
      ref={ref}
      data-slot="mesh-gradient"
      fragment={MESH}
      colors={colors}
      uniforms={{ u_warp: warp, u_grain: grain }}
      pixelRatio={pixelRatio}
      offset={offset}
      interactive={interactive}
      {...props}
    />
  )
);
MeshGradient.displayName = "MeshGradient";

export { MeshGradient };
