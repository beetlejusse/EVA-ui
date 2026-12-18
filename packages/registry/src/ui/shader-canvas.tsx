"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/** A float, or a vec2 to vec4 given as an array. */
export type ShaderUniform = number | readonly number[];

export interface ShaderCanvasProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** GLSL ES 3.00 source that defines `vec4 shade(vec2 uv)`. Return straight (not premultiplied) alpha. */
  fragment: string;
  /** CSS colors, theme tokens included, available in the shader as `u_colors[i]` (sRGB, 0 to 1). */
  colors?: readonly string[];
  /** Extra uniforms by name: numbers become `float`, arrays of 2 to 4 become `vec2` to `vec4`. */
  uniforms?: Record<string, ShaderUniform>;
  /** Playback rate of `u_time`. 1 is real time. */
  speed?: number;
  /** Freeze on the current frame. Wire it to a pause control. */
  paused?: boolean;
  /** Value of `u_time` on the first frame, which is also the still shown under reduced motion. */
  offset?: number;
  /** Feed the pointer to the shader as `u_pointer` (0 to 1, eased) and `u_hover` (0 to 1, eased). */
  interactive?: boolean;
  /**
   * Shader pixels per CSS pixel. Defaults to the display's own ratio, capped
   * at 2. Soft, blurry shaders look the same at 0.5 for a quarter of the work.
   */
  pixelRatio?: number;
}

/**
 * GLSL every fragment can call:
 *
 * - `noise(p, t)`: gradient noise, about -1 to 1. `t` turns the gradients, so
 *   the field churns in place instead of sliding.
 * - `fbm(p, t)`: four octaves of it.
 * - `hash(p)`: white noise per pixel, 0 to 1. Use it for grain.
 * - `mixLab(a, b, k)`: mixes two sRGB colors in OKLab, so midpoints stay vivid.
 */
const PRELUDE = `
uvec2 pcg(uvec2 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * 1664525u;
  v.y += v.x * 1664525u;
  v ^= v >> 16u;
  v.x += v.y * 1664525u;
  v.y += v.x * 1664525u;
  v ^= v >> 16u;
  return v;
}
float hash(vec2 p) {
  return float(pcg(uvec2(ivec2(floor(p)))).x) / 4294967296.0;
}
float corner(ivec2 cell, vec2 offset, float t) {
  uvec2 h = pcg(uvec2(cell));
  float angle = float(h.x) * 1.4629180792671596e-9 + t * (0.6 + float(h.y) * 1.8626451492309570e-10);
  return dot(vec2(cos(angle), sin(angle)), offset);
}
float noise(vec2 p, float t) {
  ivec2 i = ivec2(floor(p));
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float bottom = mix(corner(i, f, t), corner(i + ivec2(1, 0), f - vec2(1.0, 0.0), t), u.x);
  float top = mix(corner(i + ivec2(0, 1), f - vec2(0.0, 1.0), t), corner(i + ivec2(1, 1), f - vec2(1.0), t), u.x);
  return 1.5 * mix(bottom, top, u.y);
}
float fbm(vec2 p, float t) {
  float sum = 0.0;
  float gain = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += gain * noise(p, t);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7;
    gain *= 0.5;
  }
  return sum;
}
vec3 toLab(vec3 c) {
  c = mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
  vec3 lms = mat3(0.4122, 0.2119, 0.0883, 0.5363, 0.6807, 0.2817, 0.0514, 0.1074, 0.6300) * c;
  lms = pow(max(lms, 0.0), vec3(1.0 / 3.0));
  return mat3(0.2105, 1.9780, 0.0259, 0.7936, -2.4286, 0.7828, -0.0041, 0.4506, -0.8087) * lms;
}
vec3 fromLab(vec3 c) {
  vec3 lms = mat3(1.0, 1.0, 1.0, 0.3963, -0.1056, -0.0895, 0.2158, -0.0639, -1.2915) * c;
  lms = lms * lms * lms;
  vec3 rgb = max(mat3(4.0767, -1.2685, -0.0042, -3.3077, 2.6098, -0.7034, 0.2310, -0.3413, 1.7076) * lms, 0.0);
  return mix(rgb * 12.92, 1.055 * pow(rgb, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, rgb));
}
vec3 mixLab(vec3 a, vec3 b, float k) {
  return fromLab(mix(toLab(a), toLab(b), k));
}
`;

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

function fragmentSource(
  body: string,
  colorCount: number,
  uniforms: Record<string, ShaderUniform> | undefined
) {
  const extra = Object.entries(uniforms ?? {})
    .map(([name, value]) => {
      const type = typeof value === "number" ? "float" : `vec${value.length}`;
      return `uniform ${type} ${name};`;
    })
    .join("\n");
  return `#version 300 es
precision highp float;
precision highp int;
uniform float u_time;
uniform vec2 u_resolution;
uniform float u_ratio;
uniform vec2 u_pointer;
uniform float u_hover;
uniform vec3 u_colors[${Math.max(1, colorCount)}];
${extra}
out vec4 outColor;
${PRELUDE}
${body}
void main() {
  vec4 color = shade(gl_FragCoord.xy / u_resolution);
  outColor = vec4(color.rgb * color.a, color.a);
}`;
}

/** Resolve CSS colors (variables, oklch, color-mix...) to sRGB floats, as the element would paint them. */
function resolveColors(host: HTMLElement, colors: readonly string[]): number[] {
  const probe = document.createElement("span");
  probe.style.display = "none";
  host.appendChild(probe);
  const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const out: number[] = [];
  for (const color of colors) {
    probe.style.color = "";
    probe.style.color = color;
    let rgb = [0, 0, 0];
    if (context) {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = getComputedStyle(probe).color;
      context.fillRect(0, 0, 1, 1);
      rgb = Array.from(context.getImageData(0, 0, 1, 1).data.slice(0, 3));
    }
    out.push(...rgb.map((channel) => channel / 255));
  }
  probe.remove();
  return out;
}

interface Program {
  program: WebGLProgram;
  locate: (name: string) => WebGLUniformLocation | null;
}

function createProgram(gl: WebGL2RenderingContext, fragment: string): Program | null {
  const program = gl.createProgram();
  const shaders = (
    [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const
  ).map(([type, source]) => {
    const shader = gl.createShader(type);
    if (shader) {
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    return shader;
  });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
    const log = shaders
      .map((shader) => (shader ? gl.getShaderInfoLog(shader) : ""))
      .concat(gl.getProgramInfoLog(program))
      .filter(Boolean)
      .join("\n");
    console.error(`ShaderCanvas: the shader did not compile.\n${log}`);
    return null;
  }
  for (const shader of shaders) if (shader) gl.deleteShader(shader);
  gl.useProgram(program);
  const cache = new Map<string, WebGLUniformLocation | null>();
  return {
    program,
    locate: (name) => {
      let location = cache.get(name);
      if (location === undefined) {
        location = gl.getUniformLocation(program, name);
        cache.set(name, location);
      }
      return location;
    },
  };
}

const NO_COLORS: readonly string[] = [];

/**
 * A fragment shader as a background layer, themed by your CSS.
 *
 * Give it GLSL that defines `vec4 shade(vec2 uv)` and it handles the rest:
 * colors are read from CSS, so tokens like `var(--primary)` work and the
 * shader eases to the new palette when the theme changes; rendering stops
 * while the layer is off screen, in a hidden tab, or `paused`; and a lost
 * WebGL context is restored. With reduced motion it draws one still frame.
 *
 * It renders an `aria-hidden` layer that fills its container and sits behind
 * the content. Put it inside an element with `relative isolate`. Without
 * WebGL 2 the layer stays empty, so a CSS background in `className` doubles
 * as the fallback.
 */
const ShaderCanvas = React.forwardRef<HTMLDivElement, ShaderCanvasProps>(
  (
    {
      className,
      fragment,
      colors = NO_COLORS,
      uniforms,
      speed = 1,
      paused = false,
      offset = 0,
      interactive = false,
      pixelRatio,
      ...props
    },
    ref
  ) => {
    const hostRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => hostRef.current as HTMLDivElement);

    // The render loop reads the latest props from here, so changing a uniform
    // or the speed never rebuilds the GL program.
    const live = React.useRef({ colors, uniforms, speed, paused, pixelRatio });
    const invalidate = React.useRef<(recolor?: boolean) => void>(() => {});
    const colorKey = colors.join("|");
    const uniformKey = JSON.stringify(uniforms);
    const uniformShape = Object.entries(uniforms ?? {})
      .map(([name, value]) => `${name}:${typeof value === "number" ? 1 : value.length}`)
      .join();

    // biome-ignore lint/correctness/useExhaustiveDependencies: colorKey and uniformKey stand in for the colors and uniforms objects, whose identity changes every render
    React.useEffect(() => {
      const recolor = live.current.colors.join("|") !== colorKey;
      live.current = { colors, uniforms, speed, paused, pixelRatio };
      invalidate.current(recolor);
    }, [colorKey, uniformKey, speed, paused, pixelRatio]);

    const colorCount = colors.length;

    // biome-ignore lint/correctness/useExhaustiveDependencies: the program depends on the uniforms' names and types (uniformShape), not on their values
    React.useEffect(() => {
      const host = hostRef.current;
      if (!host) return;

      // A fresh canvas per effect run: a context that was released on cleanup
      // can never be used again, and Strict Mode runs every effect twice.
      const canvas = document.createElement("canvas");
      canvas.style.cssText =
        "display:block;width:100%;height:100%;opacity:0;transition:opacity 600ms ease";
      const gl = canvas.getContext("webgl2", {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "low-power",
      });
      if (!gl) return;
      host.appendChild(canvas);

      const source = fragmentSource(fragment, colorCount, live.current.uniforms);
      let built = createProgram(gl, source);
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

      let target = resolveColors(host, live.current.colors);
      let current = [...target];
      let time = offset;
      let last = 0;
      let frame = 0;
      let visible = true;
      let size: [number, number] = [0, 0];
      const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, hover: 0, over: 0 };

      const playing = () =>
        visible && !live.current.paused && !reducedMotion.matches && live.current.speed !== 0;

      const draw = (now: number) => {
        frame = 0;
        if (!built || gl.isContextLost()) return;
        // Cap the step so a hidden tab does not make the animation jump.
        const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
        last = now;
        const play = playing();
        if (play) time += dt * live.current.speed;

        // Frame-rate independent easing. Stills snap to their final values.
        const ease = (rate: number) => (reducedMotion.matches ? 1 : 1 - Math.exp(-dt * rate));
        let settling = false;
        current = current.map((value, i) => {
          const goal = target[i] ?? value;
          const next = value + (goal - value) * ease(6);
          if (Math.abs(goal - next) > 0.002) settling = true;
          return Math.abs(goal - next) > 0.002 ? next : goal;
        });
        pointer.x += (pointer.tx - pointer.x) * ease(5);
        pointer.y += (pointer.ty - pointer.y) * ease(5);
        pointer.hover += (pointer.over - pointer.hover) * ease(4);

        if (canvas.width !== size[0] || canvas.height !== size[1]) {
          canvas.width = size[0];
          canvas.height = size[1];
        }
        if (canvas.width === 0 || canvas.height === 0) return;

        const { locate } = built;
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform1f(locate("u_time"), time);
        gl.uniform2f(locate("u_resolution"), canvas.width, canvas.height);
        gl.uniform1f(locate("u_ratio"), canvas.width / Math.max(1, host.clientWidth));
        gl.uniform2f(locate("u_pointer"), pointer.x, pointer.y);
        gl.uniform1f(locate("u_hover"), pointer.hover);
        if (current.length > 0) gl.uniform3fv(locate("u_colors[0]"), current);
        for (const [name, value] of Object.entries(live.current.uniforms ?? {})) {
          const location = locate(name);
          if (typeof value === "number") gl.uniform1f(location, value);
          else if (value.length === 2) gl.uniform2fv(location, value);
          else if (value.length === 3) gl.uniform3fv(location, value);
          else gl.uniform4fv(location, value);
        }
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        canvas.style.opacity = "1";

        if (play || (settling && visible)) frame = requestAnimationFrame(draw);
        else last = 0;
      };
      const request = () => {
        if (!frame) frame = requestAnimationFrame(draw);
      };
      invalidate.current = (recolor) => {
        if (recolor) target = resolveColors(host, live.current.colors);
        request();
      };

      const measure = (entry?: ResizeObserverEntry) => {
        const dpr = window.devicePixelRatio || 1;
        const ratio = live.current.pixelRatio ?? Math.min(dpr, 2);
        const exact = entry?.devicePixelContentBoxSize?.[0];
        size =
          exact && ratio === dpr
            ? [exact.inlineSize, exact.blockSize]
            : [Math.round(host.clientWidth * ratio), Math.round(host.clientHeight * ratio)];
        request();
      };
      const resizes = new ResizeObserver(([entry]) => measure(entry));
      try {
        resizes.observe(host, { box: "device-pixel-content-box" });
      } catch {
        resizes.observe(host);
      }

      const sightings = new IntersectionObserver(
        (entries) => {
          visible = entries[entries.length - 1]?.isIntersecting ?? true;
          if (visible) request();
        },
        { rootMargin: "100px" }
      );
      sightings.observe(host);

      // Theme switches change the class or inline variables on <html>.
      const retheme = () => {
        target = resolveColors(host, live.current.colors);
        request();
      };
      const themes = new MutationObserver(retheme);
      themes.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class", "style", "data-theme"],
      });
      const scheme = window.matchMedia("(prefers-color-scheme: dark)");
      scheme.addEventListener("change", retheme);
      reducedMotion.addEventListener("change", request);

      const onPointer = (event: PointerEvent) => {
        if (event.pointerType === "touch") return;
        const rect = host.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = 1 - (event.clientY - rect.top) / rect.height;
        pointer.over = x >= 0 && x <= 1 && y >= 0 && y <= 1 ? 1 : 0;
        if (pointer.over) {
          pointer.tx = x;
          pointer.ty = y;
        }
      };
      const onLeave = () => {
        pointer.over = 0;
      };
      if (interactive) {
        window.addEventListener("pointermove", onPointer, { passive: true });
        document.documentElement.addEventListener("pointerleave", onLeave);
      }

      const onLost = (event: Event) => {
        event.preventDefault();
        cancelAnimationFrame(frame);
        frame = 0;
      };
      const onRestored = () => {
        built = createProgram(gl, source);
        last = 0;
        request();
      };
      canvas.addEventListener("webglcontextlost", onLost);
      canvas.addEventListener("webglcontextrestored", onRestored);

      return () => {
        cancelAnimationFrame(frame);
        invalidate.current = () => {};
        resizes.disconnect();
        sightings.disconnect();
        themes.disconnect();
        scheme.removeEventListener("change", retheme);
        reducedMotion.removeEventListener("change", request);
        window.removeEventListener("pointermove", onPointer);
        document.documentElement.removeEventListener("pointerleave", onLeave);
        canvas.removeEventListener("webglcontextlost", onLost);
        canvas.removeEventListener("webglcontextrestored", onRestored);
        // Browsers allow only a handful of live contexts: free this one now
        // rather than whenever the canvas is garbage collected.
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        canvas.remove();
      };
    }, [fragment, colorCount, uniformShape, interactive, offset]);

    return (
      <div
        ref={hostRef}
        aria-hidden="true"
        data-slot="shader-canvas"
        className={cn(
          "-z-10 pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]",
          className
        )}
        {...props}
      />
    );
  }
);
ShaderCanvas.displayName = "ShaderCanvas";

export { ShaderCanvas };
