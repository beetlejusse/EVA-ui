import { type PropDef, type RegistryEntry, uiItem } from "./define";

/** Props every shader background forwards to ShaderCanvas. */
const shaderProps: PropDef[] = [
  {
    name: "speed / paused",
    type: "number / boolean",
    default: "1 / false",
    description:
      "Playback rate, and a freeze on the current frame. Wire paused to a control when the page has other content next to it.",
  },
  {
    name: "interactive",
    type: "boolean",
    default: "true",
    description: "React to the pointer. Never on touch.",
  },
  {
    name: "offset",
    type: "number",
    description: "Where in time to start. Also the still frame shown under reduced motion.",
  },
  {
    name: "pixelRatio",
    type: "number",
    description: "Shader pixels per CSS pixel. Lower is cheaper; soft shaders do not need more.",
  },
];

const LAYER_NOTE = "Place it first inside an element with relative isolate.";

export const backgroundEntries: RegistryEntry[] = [
  {
    category: "backgrounds",
    isNew: true,
    stage: "flush",
    item: uiItem({
      name: "aurora-background",
      title: "Aurora Background",
      description: `Curtains of northern light that fold slowly and take their colors from your primary color. WebGL with no dependencies. ${LAYER_NOTE}`,
      registryDependencies: ["@evaui/shader-canvas", "@evaui/utils"],
    }),
    props: [
      {
        name: "colors",
        type: "[string, string, string]",
        description:
          "CSS colors for the bright lower edge, the body, and the far curtain. Defaults are mixed from the primary color.",
      },
      {
        name: "strength",
        type: "number",
        default: "1",
        description: "Opacity of the light, from 0 to 1.",
      },
      ...shaderProps,
    ],
    examples: [
      {
        name: "aurora-background-colors",
        title: "Your own sky",
        description: "Any CSS color works, theme tokens included.",
        code: `<div className="relative isolate h-80 overflow-hidden rounded-xl border">
  <AuroraBackground
    colors={["oklch(0.82 0.19 155)", "oklch(0.72 0.14 200)", "oklch(0.55 0.2 290)"]}
  />
</div>`,
      },
      {
        name: "aurora-background-paused",
        title: "With a pause control",
        description:
          "Motion that runs for more than five seconds beside other content needs a way to stop it.",
        code: `const [paused, setPaused] = React.useState(false);

<div className="relative isolate h-72 overflow-hidden">
  <AuroraBackground paused={paused} />
  <Button onClick={() => setPaused((value) => !value)}>
    {paused ? "Play" : "Pause"} animation
  </Button>
</div>`,
      },
    ],
  },
  {
    category: "backgrounds",
    isNew: true,
    stage: "flush",
    item: uiItem({
      name: "mesh-gradient",
      title: "Mesh Gradient",
      description: `Four colors melting into each other with a touch of film grain, blended in OKLab so the midpoints never turn grey. WebGL with no dependencies. ${LAYER_NOTE}`,
      registryDependencies: ["@evaui/shader-canvas"],
    }),
    props: [
      {
        name: "colors",
        type: "[string, string, string, string]",
        description:
          "CSS colors for the top left, top right, bottom right, and bottom left. Defaults are mixed from the primary color.",
      },
      {
        name: "warp",
        type: "number",
        default: "0.5",
        description: "How far the colors fold into each other, from soft blobs (0) to marble (1).",
      },
      {
        name: "grain",
        type: "number",
        default: "0.07",
        description: "Film grain. It also hides banding in dark gradients.",
      },
      ...shaderProps,
    ],
    examples: [
      {
        name: "mesh-gradient-covers",
        title: "Generated covers",
        description: "Different colors and offsets turn one component into a family of artwork.",
        code: `<div className="relative isolate aspect-square overflow-hidden rounded-xl">
  <MeshGradient
    colors={[
      "oklch(0.74 0.17 45)",
      "oklch(0.84 0.11 80)",
      "oklch(0.58 0.2 20)",
      "oklch(0.36 0.1 10)",
    ]}
    offset={40}
    warp={0.7}
  />
</div>`,
      },
      {
        name: "mesh-gradient-panel",
        title: "As a card header",
        code: `<div className="overflow-hidden rounded-xl border bg-card">
  <div className="relative isolate h-32">
    <MeshGradient warp={0.35} />
  </div>
  <div className="p-6">Studio plan</div>
</div>`,
      },
    ],
  },
  {
    category: "backgrounds",
    isNew: true,
    stage: "flush",
    item: uiItem({
      name: "dither-background",
      title: "Dither Background",
      description: `Slow swells drawn with an ordered dither: whole pixels, on or off, in your theme's colors and transparent in between. WebGL with no dependencies. ${LAYER_NOTE}`,
      registryDependencies: ["@evaui/shader-canvas"],
    }),
    props: [
      {
        name: "colors",
        type: "[string, string]",
        description: "CSS colors of the near wave and the far one.",
      },
      {
        name: "cell",
        type: "number",
        default: "3",
        description: "Size of one dither cell in CSS pixels, snapped to the display's pixels.",
      },
      {
        name: "level",
        type: "number",
        default: "0.3",
        description: "Height of the waterline, from 0 (bottom) to 1 (top).",
      },
      {
        name: "strength",
        type: "number",
        default: "0.9",
        description: "Opacity of the pattern.",
      },
      ...shaderProps,
    ],
    examples: [
      {
        name: "dither-background-cells",
        title: "Cell size",
        code: `<DitherBackground cell={2} />
<DitherBackground cell={4} />
<DitherBackground cell={8} />`,
      },
      {
        name: "dither-background-card",
        title: "Monochrome",
        description: "Both colors set to the foreground, low and quiet behind a card.",
        code: `<div className="relative isolate overflow-hidden rounded-xl border bg-card p-6">
  <DitherBackground
    colors={["var(--foreground)", "var(--foreground)"]}
    strength={0.5}
    level={0.22}
    cell={2}
  />
  <h3>Terminal mode</h3>
</div>`,
      },
    ],
  },
  {
    category: "backgrounds",
    isNew: true,
    stage: "flush",
    item: uiItem({
      name: "topography-background",
      title: "Topography Background",
      description: `Contour lines of a landscape that keeps redrawing itself and rises under the pointer. Even, antialiased lines at any slope. WebGL with no dependencies. ${LAYER_NOTE}`,
      registryDependencies: ["@evaui/shader-canvas"],
    }),
    props: [
      {
        name: "colors",
        type: "[string, string]",
        default: '["var(--foreground)", "var(--primary)"]',
        description: "CSS colors of the thin contours and of every fifth one.",
      },
      {
        name: "lines",
        type: "number",
        default: "14",
        description: "Contours per unit of height. More lines read as steeper ground.",
      },
      {
        name: "scale",
        type: "number",
        default: "1.6",
        description: "Zoom. Higher values fit more hills in the same space.",
      },
      {
        name: "lineWidth",
        type: "number",
        default: "1",
        description: "Thickness of a thin contour, in CSS pixels.",
      },
      {
        name: "fade",
        type: "boolean",
        default: "true",
        description: "Dissolve toward the edges of the container.",
      },
      ...shaderProps,
    ],
    examples: [
      {
        name: "topography-background-card",
        title: "As a map",
        code: `<div className="relative isolate h-48 border-b">
  <TopographyBackground lines={22} scale={2.4} fade={false} interactive={false} />
</div>`,
      },
      {
        name: "topography-background-dense",
        title: "Dense and fast",
        description: "Swap the two colors to bring the accent into the thin lines.",
        code: `<TopographyBackground
  colors={["var(--primary)", "var(--foreground)"]}
  lines={34}
  scale={1.1}
  speed={2}
  fade={false}
/>`,
      },
    ],
  },
  {
    category: "backgrounds",
    isNew: true,
    stage: "flush",
    item: uiItem({
      name: "dot-grid",
      title: "Dot Grid",
      description: `A field of dots that lights up and gives way around the pointer, and carries a ring outward when pressed. Drawn on one canvas that sleeps when nothing moves. ${LAYER_NOTE}`,
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "gap / size",
        type: "number",
        default: "24 / 2",
        description: "Distance between dots and their diameter, in pixels.",
      },
      {
        name: "color / activeColor",
        type: "string",
        default: 'foreground at 22% / "var(--primary)"',
        description: "CSS colors at rest and near the pointer.",
      },
      {
        name: "radius",
        type: "number",
        default: "150",
        description: "Reach of the pointer, in pixels.",
      },
      {
        name: "push",
        type: "number",
        default: "9",
        description: "How far dots give way, in pixels. 0 keeps them in place.",
      },
      {
        name: "ripple",
        type: "boolean",
        default: "true",
        description: "Send a ring through the grid when its container is pressed.",
      },
    ],
    examples: [
      {
        name: "dot-grid-fine",
        title: "Fine grid",
        code: `<div className="relative isolate overflow-hidden rounded-xl border bg-card p-6">
  <DotGrid gap={14} size={1.5} radius={110} push={5} />
  Audio workspace
</div>`,
      },
      {
        name: "dot-grid-still",
        title: "Light only",
        description: "Larger dots that change color but never move.",
        code: `<DotGrid
  gap={32}
  size={4}
  radius={220}
  push={0}
  ripple={false}
  activeColor="oklch(0.78 0.16 70)"
/>`,
      },
    ],
  },
  {
    category: "backgrounds",
    isNew: true,
    stage: "flush",
    item: uiItem({
      name: "starfield",
      title: "Starfield",
      description: `A night sky with real depth and pointer parallax, or a flight through it in warp mode. One canvas, themed, with no dependencies. ${LAYER_NOTE}`,
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "mode",
        type: '"drift" | "warp"',
        default: '"drift"',
        description: "A slow sky, or flying forward through it.",
      },
      {
        name: "density",
        type: "number",
        default: "3",
        description: "Stars per 10,000 square pixels.",
      },
      {
        name: "speed",
        type: "number",
        default: "1",
        description: "Pace of travel, relative to the mode's own.",
      },
      {
        name: "color",
        type: "string",
        default: '"var(--foreground)"',
        description: "CSS color of the stars.",
      },
      {
        name: "parallax",
        type: "number",
        default: "14",
        description: "How far the sky shifts with the pointer, in pixels.",
      },
      {
        name: "paused",
        type: "boolean",
        default: "false",
        description: "Hold the sky still.",
      },
    ],
    examples: [
      {
        name: "starfield-warp",
        title: "Warp",
        description: "Speed can change at any time; stars stretch into streaks as it rises.",
        code: `const [fast, setFast] = React.useState(false);

<div className="relative isolate h-80 overflow-hidden">
  <Starfield mode="warp" density={4} speed={fast ? 6 : 1} />
  <Button onClick={() => setFast((value) => !value)}>Engage</Button>
</div>`,
      },
      {
        name: "starfield-card",
        title: "Inside a card",
        code: `<div className="relative isolate overflow-hidden rounded-xl border bg-card p-6">
  <Starfield color="var(--primary)" density={5} parallax={8} speed={0.6} />
  Night shift
</div>`,
      },
    ],
  },
  {
    category: "backgrounds",
    isNew: true,
    stage: "flush",
    item: uiItem({
      name: "grid-beams",
      title: "Grid Beams",
      description: `A hairline grid with lights running along its lines. Pure CSS, so it works in server components. ${LAYER_NOTE}`,
      registryDependencies: ["@evaui/utils"],
      css: {
        "@keyframes grid-beams-down": {
          from: { transform: "translateY(-100%)" },
          to: { transform: "translateY(100%)" },
        },
        "@keyframes grid-beams-across": {
          from: { transform: "translateX(-100%)" },
          to: { transform: "translateX(100%)" },
        },
      },
    }),
    props: [
      {
        name: "gap",
        type: "number",
        default: "48",
        description: "Size of one grid square, in pixels.",
      },
      {
        name: "beams / duration",
        type: "number",
        default: "10 / 6",
        description: "How many lights travel the grid, and the seconds each takes to cross.",
      },
      {
        name: "color / lineColor",
        type: "string",
        default: '"var(--primary)" / foreground at 9%',
        description: "CSS colors of the lights and of the grid.",
      },
      {
        name: "fade",
        type: "boolean",
        default: "true",
        description: "Dissolve toward the edges.",
      },
      {
        name: "seed",
        type: "number",
        default: "3",
        description: "Changes which lines the lights pick.",
      },
      {
        name: "paused",
        type: "boolean",
        default: "false",
        description: "Stop the lights where they are.",
      },
    ],
    examples: [
      {
        name: "grid-beams-dense",
        title: "Dense",
        code: `<div className="relative isolate h-72 overflow-hidden rounded-xl border bg-card">
  <GridBeams gap={24} beams={18} duration={4} fade={false} />
</div>`,
      },
      {
        name: "grid-beams-panel",
        title: "Behind a panel",
        code: `<div className="relative isolate overflow-hidden rounded-xl border bg-card p-8">
  <GridBeams gap={40} beams={6} color="oklch(0.75 0.14 200)" />
  <h3>Network status</h3>
</div>`,
      },
    ],
  },
  {
    category: "backgrounds",
    isNew: true,
    stage: "flush",
    item: uiItem({
      name: "ripple-background",
      title: "Ripple Background",
      description: `Concentric rings with pulses moving out through them, for anything that broadcasts, listens, or locates. Pure CSS, so it works in server components. ${LAYER_NOTE}`,
      registryDependencies: ["@evaui/utils"],
      css: {
        "@keyframes ripple-background": {
          "0%": { opacity: 0, transform: "scale(var(--ripple-start, 0.2))" },
          "12%": { opacity: 0.7 },
          "60%": { opacity: 0.32 },
          "100%": { opacity: 0, transform: "scale(1)" },
        },
      },
    }),
    props: [
      {
        name: "rings / size / step",
        type: "number",
        default: "6 / 160 / 130",
        description:
          "Number of standing rings, diameter of the first, and how much wider each next one is.",
      },
      {
        name: "pulses / duration",
        type: "number",
        default: "3 / 6",
        description: "Pulses on their way at any time, and the seconds each one travels.",
      },
      {
        name: "color",
        type: "string",
        default: '"var(--primary)"',
        description: "CSS color of the rings.",
      },
      {
        name: "origin",
        type: '"center" | "top" | "bottom"',
        default: '"center"',
        description: "Where the rings are centered.",
      },
      {
        name: "paused",
        type: "boolean",
        default: "false",
        description: "Stop the pulses.",
      },
    ],
    examples: [
      {
        name: "ripple-background-bottom",
        title: "From an edge",
        code: `<div className="relative isolate h-80 overflow-hidden rounded-xl border bg-card">
  <RippleBackground origin="bottom" size={220} step={150} pulses={2} duration={8} />
  <h3>On air in forty cities</h3>
</div>`,
      },
      {
        name: "ripple-background-pin",
        title: "As a small locator",
        code: `<span className="relative isolate grid size-20 place-items-center overflow-hidden rounded-lg bg-muted">
  <RippleBackground rings={3} size={26} step={22} pulses={2} duration={2.6} color="oklch(0.7 0.16 155)" />
  <MapPinIcon />
</span>`,
      },
    ],
  },
  {
    category: "backgrounds",
    isNew: true,
    stage: "flush",
    item: uiItem({
      name: "shader-canvas",
      title: "Shader Canvas",
      description:
        "Bring your own fragment shader. It handles theme colors, resizing, pausing off screen, lost contexts, and reduced motion, and gives your GLSL noise, grain, and OKLab mixing to work with. The shader backgrounds are built on it.",
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "fragment",
        type: "string",
        required: true,
        description:
          "GLSL ES 3.00 that defines vec4 shade(vec2 uv) and returns straight alpha. Available: u_time, u_resolution, u_ratio, u_pointer, u_hover, u_colors, and the functions noise, fbm, hash, and mixLab.",
      },
      {
        name: "colors",
        type: "string[]",
        default: "[]",
        description:
          "CSS colors, tokens included, passed as u_colors. The shader eases to new values when the theme changes.",
      },
      {
        name: "uniforms",
        type: "Record<string, number | number[]>",
        description: "Your own uniforms. Changing a value never recompiles the shader.",
      },
      {
        name: "interactive",
        type: "boolean",
        default: "false",
        description: "Feed the pointer to u_pointer and u_hover, both eased.",
      },
      {
        name: "speed / paused / offset",
        type: "number / boolean / number",
        default: "1 / false / 0",
        description:
          "Playback rate, a freeze, and the start time, which is also the still shown under reduced motion.",
      },
      {
        name: "pixelRatio",
        type: "number",
        default: "the display's, up to 2",
        description: "Shader pixels per CSS pixel. Soft shaders look the same at 0.5.",
      },
    ],
    examples: [
      {
        name: "shader-canvas-uniforms",
        title: "Live uniforms",
        description: "Pass React state straight in.",
        code: `const RINGS = \`
vec4 shade(vec2 uv) {
  vec2 p = (uv - 0.5) * vec2(u_resolution.x / u_resolution.y, 1.0);
  float r = length(p) + noise(p * 2.0, u_time * 0.4) * u_wobble * 0.25;
  float wave = sin(r * u_count * 6.2831853 - u_time * 1.5);
  return vec4(u_colors[0], smoothstep(0.2, 0.9, wave) * smoothstep(0.75, 0.1, length(p)));
}\`;

<div className="relative isolate h-60">
  <ShaderCanvas
    fragment={RINGS}
    colors={["var(--primary)"]}
    uniforms={{ u_count: count, u_wobble: wobble }}
  />
</div>`,
      },
      {
        name: "shader-canvas-halftone",
        title: "Halftone",
        description: "Sizes in CSS pixels stay crisp when multiplied by u_ratio.",
        code: `const HALFTONE = \`
vec4 shade(vec2 uv) {
  float cell = 9.0 * u_ratio;
  vec2 id = floor(gl_FragCoord.xy / cell);
  vec2 local = (fract(gl_FragCoord.xy / cell) - 0.5) * 2.0;
  float tone = 0.5 + 0.8 * fbm((id + 0.5) * cell / u_resolution.y * 1.4, u_time * 0.35);
  float size = clamp(tone, 0.05, 1.05);
  return vec4(u_colors[0], 1.0 - smoothstep(size - 0.18, size + 0.04, length(local)));
}\`;

<ShaderCanvas fragment={HALFTONE} colors={["var(--foreground)"]} />`,
      },
    ],
  },
];
