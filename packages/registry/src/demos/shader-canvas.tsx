"use client";

import * as React from "react";

import { Label } from "@/components/ui/label";
import { ShaderCanvas } from "@/components/ui/shader-canvas";
import { Slider } from "@/components/ui/slider";

import type { DemoMap } from "./types";

const THREADS = `
vec4 shade(vec2 uv) {
  float x = uv.x * u_resolution.x / u_resolution.y;
  float t = u_time * 0.25;
  float light = 0.0;
  float tint = 0.0;
  for (int i = 0; i < 30; i++) {
    float k = float(i) / 29.0;
    float swing = noise(vec2(x * 0.7 + k * 0.9, k * 1.6), t + k * 1.5);
    float open = 0.10 + 0.34 * smoothstep(0.0, 1.0, abs(uv.x - 0.5) * 2.0);
    float y = 0.5 + (k - 0.5) * open + swing * 0.24;
    y += (u_pointer.y - 0.5) * u_hover * 0.16 * exp(-pow((uv.x - u_pointer.x) * 4.0, 2.0));
    float d = abs(uv.y - y) * u_resolution.y / u_ratio;
    float strand = exp(-d * d * 1.1) * 0.55 + exp(-d * 0.18) * 0.028;
    light += strand;
    tint += strand * k;
  }
  vec3 color = mixLab(u_colors[0], u_colors[1], clamp(tint / max(light, 0.001), 0.0, 1.0));
  float ends = smoothstep(0.0, 0.18, uv.x) * smoothstep(0.0, 0.18, 1.0 - uv.x);
  return vec4(color, clamp(light, 0.0, 1.0) * ends);
}
`;

function ShaderCanvasDemo() {
  return (
    <div className="relative isolate flex h-[30rem] w-full flex-col items-center justify-end overflow-hidden px-6 pb-14 text-center">
      <ShaderCanvas
        fragment={THREADS}
        colors={["var(--primary)", "color-mix(in oklab, var(--primary) 40%, oklch(0.8 0.14 200))"]}
        offset={14}
        interactive
      />
      <h3 className="text-balance font-display font-semibold text-3xl tracking-tight @lg:text-4xl">
        Thirty threads, forty lines of GLSL
      </h3>
    </div>
  );
}

const RINGS = `
vec4 shade(vec2 uv) {
  vec2 p = (uv - 0.5) * vec2(u_resolution.x / u_resolution.y, 1.0);
  float r = length(p) + noise(p * 2.0, u_time * 0.4) * u_wobble * 0.25;
  float wave = sin(r * u_count * 6.2831853 - u_time * 1.5);
  float line = smoothstep(0.2, 0.9, wave);
  return vec4(u_colors[0], line * smoothstep(0.75, 0.1, length(p)));
}
`;

function ShaderCanvasUniformsDemo() {
  const [count, setCount] = React.useState(14);
  const [wobble, setWobble] = React.useState(0.4);
  return (
    <div className="w-full max-w-lg overflow-hidden rounded-xl border bg-card">
      <div className="relative isolate h-60">
        <ShaderCanvas
          fragment={RINGS}
          colors={["var(--primary)"]}
          uniforms={{ u_count: count, u_wobble: wobble }}
        />
      </div>
      <div className="grid gap-5 border-t p-5 @lg:grid-cols-2">
        <div className="grid gap-3">
          <Label>Rings</Label>
          <Slider
            aria-label="Rings"
            min={4}
            max={32}
            value={[count]}
            onValueChange={([value]) => setCount(value ?? 14)}
          />
        </div>
        <div className="grid gap-3">
          <Label>Wobble</Label>
          <Slider
            aria-label="Wobble"
            min={0}
            max={1}
            step={0.05}
            value={[wobble]}
            onValueChange={([value]) => setWobble(value ?? 0.4)}
          />
        </div>
      </div>
    </div>
  );
}

const HALFTONE = `
vec4 shade(vec2 uv) {
  float cell = 9.0 * u_ratio;
  vec2 id = floor(gl_FragCoord.xy / cell);
  vec2 local = (fract(gl_FragCoord.xy / cell) - 0.5) * 2.0;
  vec2 q = (id + 0.5) * cell / u_resolution;
  float aspect = u_resolution.x / u_resolution.y;
  float tone = 0.5 + 0.8 * fbm(vec2(q.x * aspect, q.y) * 1.4, u_time * 0.35);
  float dotSize = clamp(tone, 0.05, 1.05);
  float shape = 1.0 - smoothstep(dotSize - 0.18, dotSize + 0.04, length(local));
  return vec4(u_colors[0], shape * 0.9);
}
`;

function ShaderCanvasHalftoneDemo() {
  return (
    <div className="relative isolate h-72 w-full overflow-hidden rounded-xl border bg-background">
      <ShaderCanvas fragment={HALFTONE} colors={["var(--foreground)"]} offset={5} />
    </div>
  );
}

const demos: DemoMap = {
  "shader-canvas": ShaderCanvasDemo,
  "shader-canvas-uniforms": ShaderCanvasUniformsDemo,
  "shader-canvas-halftone": ShaderCanvasHalftoneDemo,
};

export default demos;
