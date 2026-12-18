import { HUGEICONS_DEPS, type RegistryEntry, uiItem } from "./define";

/** The first of the animated components: the standard the rest follow. */
export const referenceEntries: RegistryEntry[] = [
  {
    category: "text",
    isNew: true,
    item: uiItem({
      name: "text-reveal",
      title: "Text Reveal",
      description:
        "Headings and paragraphs that enter word by word or letter by letter, rising, sharpening, or sliding out of a mask. CSS-driven, with inline markup preserved and text that stays readable to screen readers.",
      registryDependencies: ["@evaui/utils"],
      css: {
        "@keyframes text-reveal-rise": {
          from: { opacity: 0, transform: "translateY(0.7em)" },
        },
        "@keyframes text-reveal-blur": {
          from: { opacity: 0, filter: "blur(12px)", transform: "translateY(0.25em)" },
        },
        "@keyframes text-reveal-mask": {
          from: { transform: "translateY(135%)" },
        },
        "@keyframes text-reveal-fade": {
          from: { opacity: 0 },
        },
      },
    }),
    props: [
      {
        name: "children",
        type: "ReactNode",
        required: true,
        description:
          "The text. Inline elements such as a colored <span> keep their markup while their words animate.",
      },
      {
        name: "as",
        type: '"p" | "span" | "div" | "h1" … "h6"',
        default: '"p"',
        description: "Element to render. Use the heading level the page needs.",
      },
      {
        name: "by",
        type: '"word" | "letter"',
        default: '"word"',
        description:
          "What enters as one piece. Letters add a visually hidden copy for assistive tech, so keep links out of them.",
      },
      {
        name: "effect",
        type: '"rise" | "blur" | "mask" | "fade"',
        default: '"rise"',
        description: "How each piece enters.",
      },
      {
        name: "trigger",
        type: '"view" | "mount"',
        default: '"view"',
        description:
          "Start when scrolled into view, or at first paint. Use mount above the fold: it needs no JavaScript.",
      },
      {
        name: "duration / stagger / delay",
        type: "number",
        default: "0.8 / 0.06 / 0",
        description: "Timing in seconds. Letters default to a stagger of 0.025.",
      },
    ],
    examples: [
      {
        name: "text-reveal-effects",
        title: "Effects",
        description: "Four entrances. Reduced motion swaps all of them for a plain fade.",
        code: `<TextReveal effect="rise">Good type does the heavy lifting</TextReveal>
<TextReveal effect="blur">Good type does the heavy lifting</TextReveal>
<TextReveal effect="mask">Good type does the heavy lifting</TextReveal>
<TextReveal effect="fade">Good type does the heavy lifting</TextReveal>`,
      },
      {
        name: "text-reveal-letters",
        title: "Letter by letter",
        description: "Best for one or two words. Words never break in the middle.",
        code: `<TextReveal as="h2" by="letter" effect="mask" duration={0.7}>
  Copenhagen
</TextReveal>`,
      },
    ],
  },
  {
    category: "text",
    isNew: true,
    item: uiItem({
      name: "text-shimmer",
      title: "Text Shimmer",
      description:
        "Muted text with a band of light passing over it, for labels that mean work is in progress. Pure CSS on real text, so it works in server components.",
      registryDependencies: ["@evaui/utils"],
      css: {
        "@keyframes text-shimmer": {
          from: { "background-position": "150% 0, 0 0" },
          to: { "background-position": "-50% 0, 0 0" },
        },
      },
    }),
    props: [
      {
        name: "as",
        type: '"span" | "p" | "div" | "h1" … "h4"',
        default: '"span"',
        description: "Element to render.",
      },
      {
        name: "duration",
        type: "number",
        default: "2",
        description: "Seconds for the light to cross the text once.",
      },
      {
        name: "spread",
        type: "string",
        default: '"18%"',
        description: "Half the width of the light, relative to the text.",
      },
      {
        name: "highlight",
        type: "string",
        default: '"var(--foreground)"',
        description: "Color of the light.",
      },
      {
        name: "paused",
        type: "boolean",
        default: "false",
        description: "Hold the light still.",
      },
    ],
    examples: [
      {
        name: "text-shimmer-status",
        title: "In a status row",
        description:
          "The shimmer is only visual. A role of status is what announces the change to assistive tech.",
        code: `<div role="status">
  <TextShimmer className="font-medium">Drafting your release notes</TextShimmer>
  <p className="text-muted-foreground">Usually takes about ten seconds.</p>
</div>`,
      },
      {
        name: "text-shimmer-heading",
        title: "As a heading",
        description: "Slower, wider, and tinted with the primary color.",
        code: `<TextShimmer
  as="h2"
  duration={3.5}
  spread="28%"
  highlight="var(--primary)"
  className="font-semibold text-6xl"
>
  Something is coming
</TextShimmer>`,
      },
    ],
  },
  {
    category: "effects",
    isNew: true,
    item: uiItem({
      name: "border-beam",
      title: "Border Beam",
      description:
        "A light that runs along the border of any container at a constant speed, with a soft glow. Pure CSS; drop it inside and it takes the container's shape.",
      registryDependencies: ["@evaui/utils"],
      css: {
        "@keyframes border-beam": {
          to: { "offset-distance": "100%" },
        },
      },
    }),
    props: [
      {
        name: "duration",
        type: "number",
        default: "8",
        description: "Seconds for one lap.",
      },
      {
        name: "offset",
        type: "number",
        default: "0",
        description: "Seconds to start into the lap, to keep neighboring beams out of step.",
      },
      {
        name: "length / thickness",
        type: "number",
        default: "140 / 1",
        description: "Length of the light and width of the border it runs along, in pixels.",
      },
      {
        name: "color",
        type: "string",
        default: '"var(--primary)"',
        description: "Color of the light. Any CSS color.",
      },
      {
        name: "beams",
        type: "number",
        default: "1",
        description: "How many lights share the border, evenly spaced.",
      },
      {
        name: "radius",
        type: "string",
        default: '"var(--radius)"',
        description: "Corner radius of the container, so the light turns where the corner does.",
      },
      {
        name: "glow / reverse / paused",
        type: "boolean",
        default: "true / false / false",
        description: "Soft bleed past the border, counterclockwise travel, and a full stop.",
      },
    ],
    examples: [
      {
        name: "border-beam-pair",
        title: "Two beams",
        code: `<div className="relative rounded-lg border bg-card p-6">
  Two lights, half a lap apart
  <BorderBeam beams={2} duration={10} length={200} thickness={1.5} />
</div>`,
      },
      {
        name: "border-beam-input",
        title: "Around a pill",
        description: "Pass the radius of the container when it is not the theme default.",
        code: `<form className="relative flex rounded-full border bg-card p-1.5">
  <input placeholder="Ask about your data" className="flex-1 bg-transparent px-4" />
  <Button size="icon" className="rounded-full">
    <ArrowUpIcon />
  </Button>
  <BorderBeam radius="999px" duration={5} length={90} color="oklch(0.75 0.15 200)" />
</form>`,
      },
    ],
  },
  {
    category: "effects",
    isNew: true,
    item: uiItem({
      name: "motion-toggle",
      title: "Motion Toggle",
      description:
        "A small pause button for looping motion: backgrounds, marquees, anything that moves on its own. Its accessible name follows the state, and it disappears under reduced motion, where there is nothing left to pause.",
      dependencies: [...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "paused",
        type: "boolean",
        required: true,
        description: "Whether the motion is stopped. Pass the same value to every animation.",
      },
      {
        name: "onPausedChange",
        type: "(paused: boolean) => void",
        required: true,
        description: "Called with the new state when the button is pressed.",
      },
      {
        name: "label",
        type: "string",
        default: '"animation"',
        description: 'What it controls. Read after the action: "Pause background".',
      },
    ],
    examples: [
      {
        name: "motion-toggle-marquee",
        title: "Beside a marquee",
        description:
          "Motion that runs for more than five seconds needs a way to stop it, decorative or not.",
        code: `const [paused, setPaused] = useState(false);

<div className="flex items-center gap-4">
  <Marquee paused={paused} className="min-w-0 flex-1">
    {cities}
  </Marquee>
  <MotionToggle paused={paused} onPausedChange={setPaused} label="city names" />
</div>`,
      },
    ],
  },
];
