import { type RegistryEntry, uiItem } from "./define";

/** Animated text. `text-reveal` and `text-shimmer` live in ./reference.ts. */
export const textEntries: RegistryEntry[] = [
  {
    category: "text",
    isNew: true,
    item: uiItem({
      name: "typewriter",
      title: "Typewriter",
      description:
        "Types a phrase with an uneven, human rhythm, or cycles through several. The space for the longest phrase is reserved up front, so nothing around it moves.",
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "text",
        type: "string | readonly string[]",
        required: true,
        description:
          "The phrase to type, or several to cycle through. A single phrase types in from empty; several start with the first one complete.",
      },
      {
        name: "speed / deleteSpeed",
        type: "number",
        default: "0.055 / 0.03",
        description:
          "Seconds per typed and per deleted character. Typing varies a little around its value and rests after commas and full stops.",
      },
      {
        name: "hold",
        type: "number",
        default: "1.8",
        description: "Seconds a finished phrase stays before it is deleted.",
      },
      {
        name: "loop",
        type: "boolean",
        default: "true for several phrases",
        description: "Start over after the last phrase.",
      },
      {
        name: "trigger",
        type: '"view" | "mount"',
        default: '"view"',
        description: "Start when scrolled into view, or as soon as it is on the page.",
      },
      {
        name: "caret",
        type: "ReactNode",
        default: "true",
        description:
          "The caret: false for none, or an element of your own. It is solid while typing, blinks while holding, and leaves when there is nothing left to type.",
      },
      {
        name: "paused",
        type: "boolean",
        default: "false",
        description: "Stop where it is. Wire it to a pause control when the text loops.",
      },
      {
        name: "onPhrase",
        type: "(index: number) => void",
        description:
          "Called each time a phrase has been typed to its end. With reduced motion it is called once, for the phrase shown.",
      },
    ],
    examples: [
      {
        name: "typewriter-prompt",
        title: "Ideas in a prompt box",
        description:
          "Phrases of different lengths wrap without moving the box. Text that keeps changing needs a way to stop it, so a button is wired to paused.",
        code: `const [paused, setPaused] = React.useState(false);

<p className="text-muted-foreground leading-6">
  <Typewriter
    text={ideas}
    speed={0.04}
    deleteSpeed={0.012}
    hold={2.6}
    paused={paused}
  />
</p>
<Button variant="ghost" onClick={() => setPaused((value) => !value)}>
  {paused ? "Resume ideas" : "Pause ideas"}
</Button>`,
      },
      {
        name: "typewriter-terminal",
        title: "One command, with a block caret",
        description: "onPhrase reveals the output once the command is typed.",
        code: `const [typed, setTyped] = React.useState(false);

<p className="flex gap-2 font-mono text-sm">
  <span className="text-primary">$</span>
  <Typewriter
    text="bunx shadcn add @evaui/typewriter"
    speed={0.045}
    caret={<span className="h-[1.15em] w-[0.6em] bg-foreground/80" />}
    onPhrase={() => setTyped(true)}
  />
</p>
{typed ? <Output /> : null}`,
      },
    ],
  },
  {
    category: "text",
    isNew: true,
    item: uiItem({
      name: "scramble-text",
      title: "Scramble Text",
      description:
        "Text that resolves, letter by letter, out of random glyphs. Glyphs flicker in the place of the letter they become, so wrapping, width, and kerning never change.",
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "children",
        type: "string",
        required: true,
        description: "The text to resolve to. When it changes, the new text resolves in its place.",
      },
      {
        name: "as",
        type: '"span" | "p" | "div" | "h1" … "h6"',
        default: '"span"',
        description: "Element to render. Use the heading level the page needs.",
      },
      {
        name: "trigger",
        type: '"view" | "mount" | "hover"',
        default: '"view"',
        description:
          "Run when scrolled into view, on mount, or each time the pointer enters the text or the link or button around it.",
      },
      {
        name: "duration",
        type: "number",
        default: "0.9",
        description: "Seconds until the last letter is in place.",
      },
      {
        name: "characters",
        type: "string",
        description:
          "Characters to scramble with. By default capitals stand in for capitals, digits for digits, and narrow letters for narrow ones.",
      },
      {
        name: "from",
        type: '"start" | "end" | "center" | "random"',
        default: '"start"',
        description: "Which letters resolve first.",
      },
    ],
    examples: [
      {
        name: "scramble-text-hover",
        title: "On hover",
        description:
          "The whole link is the target, not just the letters. A wave passes through, so the label stays readable.",
        code: `<a href="/work/harbor-booking" className="flex items-center gap-4 py-4">
  <span className="text-muted-foreground text-xs">2026</span>
  <ScrambleText trigger="hover" duration={0.6} className="font-medium text-xl">
    Harbor booking
  </ScrambleText>
</a>`,
      },
      {
        name: "scramble-text-status",
        title: "A status that changes",
        description:
          "New text scrambles in by itself. The role of status announces the real text, never the glyphs.",
        code: `<p role="status" className="font-mono text-sm">
  <ScrambleText trigger="mount" duration={0.7} characters="01">
    {status}
  </ScrambleText>
</p>`,
      },
      {
        name: "scramble-text-order",
        title: "Order",
        code: `<ScrambleText from="start">Order out of noise</ScrambleText>
<ScrambleText from="end">Order out of noise</ScrambleText>
<ScrambleText from="center">Order out of noise</ScrambleText>
<ScrambleText from="random">Order out of noise</ScrambleText>`,
      },
    ],
  },
  {
    category: "text",
    isNew: true,
    item: uiItem({
      name: "text-rotator",
      title: "Text Rotator",
      description:
        "A slot in a sentence where words take turns. It stays on the baseline at any size, and its width glides to each word so the rest of the line follows.",
      registryDependencies: ["@evaui/utils"],
      css: {
        "@keyframes text-rotator-roll-in": {
          from: { transform: "translateY(calc(100% + 0.12em))" },
        },
        "@keyframes text-rotator-roll-out": {
          to: { transform: "translateY(calc(-100% - 0.12em))" },
        },
        "@keyframes text-rotator-flip-in": {
          from: { opacity: 0, transform: "rotateX(-90deg)" },
        },
        "@keyframes text-rotator-flip-out": {
          to: { opacity: 0, transform: "rotateX(90deg)" },
        },
        "@keyframes text-rotator-blur-in": {
          from: { opacity: 0, filter: "blur(0.2em)" },
        },
        "@keyframes text-rotator-blur-out": {
          to: { opacity: 0, filter: "blur(0.2em)" },
        },
        "@keyframes text-rotator-slide-in": {
          from: { opacity: 0, transform: "translateX(calc(var(--rotator-direction, 1) * 0.5em))" },
        },
        "@keyframes text-rotator-slide-out": {
          to: { opacity: 0, transform: "translateX(calc(var(--rotator-direction, 1) * -0.3em))" },
        },
        "@keyframes text-rotator-fade-in": {
          from: { opacity: 0 },
        },
        "@keyframes text-rotator-fade-out": {
          to: { opacity: 0 },
        },
      },
    }),
    props: [
      {
        name: "words",
        type: "readonly string[]",
        required: true,
        description: "The words that take turns. Short phrases work too, each on one line.",
      },
      {
        name: "interval",
        type: "number",
        default: "2.2",
        description: "Seconds each word stays, its entrance included.",
      },
      {
        name: "effect",
        type: '"roll" | "flip" | "blur" | "slide"',
        default: '"roll"',
        description: "How one word replaces the next. Reduced motion fades instead.",
      },
      {
        name: "paused / pauseOnHover",
        type: "boolean",
        default: "false / false",
        description:
          "Stay on the current word, always or while the pointer is over it. Wire paused to a button for people who do not use a pointer.",
      },
      {
        name: "label",
        type: "string",
        default: "all words, joined",
        description: "What assistive tech reads in place of the changing word.",
      },
      {
        name: "onChange",
        type: "(index: number) => void",
        description: "Called with the index of each new word.",
      },
    ],
    examples: [
      {
        name: "text-rotator-effects",
        title: "Effects",
        code: `Live in <TextRotator effect="roll" words={["minutes", "one command", "an afternoon"]} />
Live in <TextRotator effect="flip" words={["minutes", "one command", "an afternoon"]} />
Live in <TextRotator effect="blur" words={["minutes", "one command", "an afternoon"]} />
Live in <TextRotator effect="slide" words={["minutes", "one command", "an afternoon"]} />`,
      },
      {
        name: "text-rotator-synced",
        title: "In step with other content",
        description:
          "onChange keeps the person below in step with the city. Padding and a background on the rotator make a pill that resizes with the word.",
        code: `const [index, setIndex] = React.useState(0);
const [paused, setPaused] = React.useState(false);

<h3 className="font-semibold text-xl">
  On call in{" "}
  <TextRotator
    words={offices.map((office) => office.city)}
    label="Lisbon, São Paulo or Oslo"
    interval={3}
    paused={paused}
    pauseOnHover
    onChange={setIndex}
    className="rounded-md bg-primary/10 px-2 text-primary"
  />
</h3>
<Person {...offices[index]} />`,
      },
    ],
  },
  {
    category: "text",
    isNew: true,
    item: uiItem({
      name: "animated-number",
      title: "Animated Number",
      description:
        "A number whose digits roll like an odometer when it changes. Each digit belongs to a place value, and currency, percent, compact, negative, and decimal formats all work.",
      registryDependencies: ["@evaui/utils"],
      css: {
        "@keyframes animated-number-fade": {
          from: { opacity: 0 },
        },
      },
    }),
    props: [
      {
        name: "value",
        type: "number",
        required: true,
        description: "The number to show. When it changes, only the digits that differ roll.",
      },
      {
        name: "from",
        type: "number",
        description:
          "Where the first roll starts. Without it the number is simply there, and only changes roll.",
      },
      {
        name: "format",
        type: "Intl.NumberFormatOptions",
        description:
          "How to write the number: currency, percent, unit, compact notation, decimals.",
      },
      {
        name: "locale",
        type: "string",
        default: '"en-US"',
        description: "Language of the format. Fixed, so the server and the browser agree.",
      },
      {
        name: "prefix / suffix",
        type: "ReactNode",
        description: "Text or an icon right before and right after the number.",
      },
      {
        name: "duration / stagger",
        type: "number",
        default: "0.9 / 0.04",
        description: "Seconds one digit rolls, and seconds between one moving digit and the next.",
      },
      {
        name: "trigger",
        type: '"view" | "mount"',
        default: '"view"',
        description: "When the roll from `from` starts: in view, or as soon as it is on the page.",
      },
    ],
    examples: [
      {
        name: "animated-number-counter",
        title: "A counter and its total",
        description:
          "Going from 9 to 10 opens a new column. aria-live announces the count; the total stays quiet.",
        code: `<Button aria-label="Remove a seat" onClick={() => setSeats(seats - 1)}>
  <MinusIcon />
</Button>
<AnimatedNumber value={seats} duration={0.5} aria-live="polite" className="text-4xl" />
<Button aria-label="Add a seat" onClick={() => setSeats(seats + 1)}>
  <PlusIcon />
</Button>

<AnimatedNumber
  value={seats * 12.5}
  format={{ style: "currency", currency: "USD" }}
/>`,
      },
      {
        name: "animated-number-formats",
        title: "Formats",
        description: "With from, the number counts up the first time it is seen.",
        code: `<AnimatedNumber
  from={0}
  value={1_840_000}
  format={{ notation: "compact", maximumFractionDigits: 2 }}
/>
<AnimatedNumber
  from={0}
  value={0.9998}
  format={{ style: "percent", minimumFractionDigits: 2 }}
/>
<AnimatedNumber
  from={0}
  value={-42.5}
  format={{ style: "unit", unit: "kilobyte", signDisplay: "exceptZero" }}
/>`,
      },
    ],
  },
  {
    category: "text",
    isNew: true,
    item: uiItem({
      name: "gradient-text",
      title: "Gradient Text",
      description:
        "Text filled with a gradient that drifts slowly through it, blended in OKLab and without a seam at any angle. Pure CSS on real text, so it works in server components.",
      registryDependencies: ["@evaui/utils"],
      css: {
        "@keyframes gradient-text": {
          from: { "background-position": "0 0" },
          to: { "background-position": "var(--gradient-shift)" },
        },
      },
    }),
    props: [
      {
        name: "as",
        type: '"span" | "p" | "div" | "h1" … "h6"',
        default: '"span"',
        description: "Element to render. Use the heading level the page needs.",
      },
      {
        name: "colors",
        type: "readonly string[]",
        default: "primary and two warmer neighbors",
        description:
          "Two or more CSS colors. Any letter can have any of them, so each has to stand out from the background.",
      },
      {
        name: "angle",
        type: "number",
        default: "100",
        description: "Direction of the gradient in degrees, as in CSS: 90 runs left to right.",
      },
      {
        name: "duration",
        type: "number",
        default: "6",
        description: "Seconds until the drift repeats.",
      },
      {
        name: "animate",
        type: "boolean",
        default: "true",
        description:
          "Let the colors drift. When off, the gradient spans the element once, first color to last; add w-fit to a heading narrower than its column.",
      },
      {
        name: "paused",
        type: "boolean",
        default: "false",
        description: "Hold the drift where it is.",
      },
    ],
    examples: [
      {
        name: "gradient-text-colors",
        title: "Your own colors",
        description: "One palette per product, with a control that stops all of them.",
        code: `<GradientText
  colors={["oklch(0.66 0.13 235)", "oklch(0.7 0.13 185)", "oklch(0.68 0.14 160)"]}
  duration={8}
  paused={paused}
  className="font-semibold text-5xl tracking-tight"
>
  Tidewater
</GradientText>`,
      },
      {
        name: "gradient-text-static",
        title: "Still, from top to bottom",
        description: "A quiet fade built from the text color, for a large number or a heading.",
        code: `<GradientText
  as="p"
  animate={false}
  angle={180}
  colors={[
    "var(--foreground)",
    "color-mix(in oklab, var(--foreground) 40%, var(--background))",
  ]}
  className="font-bold text-9xl leading-none tracking-tight"
>
  3.0
</GradientText>`,
      },
    ],
  },
  {
    category: "text",
    isNew: true,
    item: uiItem({
      name: "text-highlight",
      title: "Text Highlight",
      description:
        "Marks a phrase in running text the way a pen would: highlighted, underlined, boxed, circled, or struck out. Marker, underline, and strike follow the text across line breaks.",
      registryDependencies: ["@evaui/utils"],
      css: {
        "@keyframes text-highlight-sweep": {
          from: { "background-size": "0% var(--highlight-stroke), 100% 100%" },
        },
        "@keyframes text-highlight-draw": {
          from: { "stroke-dashoffset": 1.1 },
          to: { "stroke-dashoffset": 0 },
        },
      },
    }),
    props: [
      {
        name: "variant",
        type: '"marker" | "underline" | "box" | "circle" | "strike"',
        default: '"marker"',
        description:
          "What is drawn. Box and circle keep the phrase together as one piece; strike renders an <s>, the others a <mark>.",
      },
      {
        name: "color",
        type: "string",
        default: '"var(--primary)"',
        description: "Color of the ink. The marker thins it, so the text on top stays readable.",
      },
      {
        name: "trigger",
        type: '"view" | "mount"',
        default: '"view"',
        description: "Draw when scrolled into view, or as soon as it is on the page.",
      },
      {
        name: "delay / duration",
        type: "number",
        default: "0 / 0.8",
        description: "Seconds before the pen starts, and seconds it takes.",
      },
      {
        name: "strokeWidth",
        type: "number | string",
        default: "relative to the text size",
        description:
          "Width of the line: pixels, or any CSS length. For the marker it is the height of the band.",
      },
    ],
    examples: [
      {
        name: "text-highlight-variants",
        title: "Variants",
        code: `Ship when <TextHighlight variant="marker">it feels right</TextHighlight>
Ship when <TextHighlight variant="underline">it feels right</TextHighlight>
Ship when <TextHighlight variant="strike">it feels right</TextHighlight>
Ship when <TextHighlight variant="box">it feels right</TextHighlight>
Ship when <TextHighlight variant="circle">it feels right</TextHighlight>`,
      },
      {
        name: "text-highlight-prose",
        title: "In an article",
        description:
          "Long phrases wrap with the text around them. Delays put several marks in reading order.",
        code: `<p>
  We watched four people use it, and{" "}
  <TextHighlight color="oklch(0.85 0.17 95)" duration={1.2}>
    not one of them opened the panel, because the defaults were
    already what they wanted
  </TextHighlight>
  . So the panel is gone.
</p>
<p>
  What stays costs{" "}
  <TextHighlight variant="strike" color="var(--destructive)" delay={0.8}>
    $49
  </TextHighlight>{" "}
  <TextHighlight variant="underline" delay={1.2}>
    $29 a month
  </TextHighlight>
  .
</p>`,
      },
    ],
  },
  {
    category: "text",
    isNew: true,
    item: uiItem({
      name: "scroll-text",
      title: "Scroll Text",
      description:
        "A paragraph that lights up word by word as it scrolls through the viewport. Pure CSS with a view timeline: no scroll listeners, links and emphasis intact, and it works in server components.",
      registryDependencies: ["@evaui/utils"],
      css: {
        "@keyframes scroll-text": {
          from: { opacity: "var(--scroll-text-dim)" },
        },
      },
    }),
    props: [
      {
        name: "children",
        type: "ReactNode",
        required: true,
        description: "The text. Inline elements such as <strong> and links keep their markup.",
      },
      {
        name: "as",
        type: '"p" | "div" | "blockquote" | "h1" … "h6"',
        default: '"p"',
        description: "Element to render.",
      },
      {
        name: "dim",
        type: "number",
        default: "0.2",
        description: "Opacity of the words that have not been reached yet.",
      },
      {
        name: "range",
        type: "readonly [start: number, end: number]",
        default: "[0.15, 0.55]",
        description:
          "When the first word starts and the last one is done: 0 is the top edge coming in at the bottom of the viewport, 1 is the bottom edge leaving at the top. End later for a paragraph taller than the screen.",
      },
    ],
    examples: [
      {
        name: "scroll-text-markup",
        title: "With links and emphasis",
        description:
          "It follows the nearest scrolling ancestor, here a panel. A higher dim keeps longer reading comfortable.",
        code: `<ScrollText dim={0.3} range={[0.26, 0.58]}>
  It took <strong>fourteen months</strong>, which is ten more than we promised.
  What did not make it is listed in <a href="/releases">the release notes</a>,
  with dates this time.
</ScrollText>`,
      },
      {
        name: "scroll-text-lines",
        title: "One line at a time",
        description: "Every paragraph has its own timeline, so each lights up in its turn.",
        code: `<ol className="space-y-24">
  {principles.map((principle) => (
    <li key={principle}>
      <ScrollText
        dim={0.12}
        range={[0.28, 0.5]}
        className="text-balance font-semibold text-5xl leading-[1.1] tracking-tight"
      >
        {principle}
      </ScrollText>
    </li>
  ))}
</ol>`,
      },
    ],
  },
  {
    category: "text",
    isNew: true,
    item: uiItem({
      name: "proximity-text",
      title: "Proximity Text",
      description:
        "Letters that gain weight, lift, or take on a color as the pointer comes closer. Words keep their width while their letters change, and the loop sleeps when nothing moves.",
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "children",
        type: "string",
        required: true,
        description: "The text. Its letters respond one by one.",
      },
      {
        name: "as",
        type: '"span" | "p" | "div" | "h1" … "h6"',
        default: '"span"',
        description: "Element to render. Use the heading level the page needs.",
      },
      {
        name: "radius",
        type: "number",
        default: "140",
        description: "How far the pointer reaches, in pixels.",
      },
      {
        name: "effect",
        type: '"weight" | "lift" | "color"',
        default: '"weight"',
        description:
          "What a letter does as the pointer comes closer. Weight needs a variable font; others jump between the weights they have.",
      },
      {
        name: "from / to",
        type: "number",
        default: "300 / 800",
        description: "Font weight at rest and right under the pointer, for the weight effect.",
      },
      {
        name: "color",
        type: "string",
        default: '"var(--primary)"',
        description: "Color right under the pointer, for the color effect.",
      },
    ],
    examples: [
      {
        name: "proximity-text-color",
        title: "Color",
        description:
          "Muted text that the pointer lights up. Text still has to be readable at rest.",
        code: `<ProximityText
  as="p"
  effect="color"
  color="var(--foreground)"
  radius={170}
  className="font-medium text-4xl text-muted-foreground"
>
  Carry the light to the part you want to read.
</ProximityText>`,
      },
      {
        name: "proximity-text-lift",
        title: "Lift",
        description: "A small radius keeps the movement to the link under the pointer.",
        code: `<a href="/writing">
  <ProximityText effect="lift" radius={80} className="font-semibold text-3xl">
    Writing
  </ProximityText>
</a>`,
      },
    ],
  },
  {
    category: "text",
    isNew: true,
    item: uiItem({
      name: "circular-text",
      title: "Circular Text",
      description:
        "Text set around a circle and turning slowly, with a still center for an icon or a number. The type is fitted to the circumference. Pure SVG and CSS, so it works in server components.",
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "text",
        type: "string",
        required: true,
        description:
          "The text on the ring. End it with a separator, such as a middle dot. It also names a link or button around the ring.",
      },
      {
        name: "repeat",
        type: "number",
        default: "1",
        description: "How many times the text goes around. Assistive tech still reads it once.",
      },
      {
        name: "size",
        type: "number",
        default: "140",
        description:
          "Diameter in pixels. The type size follows from it and from the length of the text; a text-* class overrides it.",
      },
      {
        name: "duration",
        type: "number",
        default: "16",
        description: "Seconds for one turn.",
      },
      {
        name: "reverse",
        type: "boolean",
        default: "false",
        description: "Turn counterclockwise.",
      },
      {
        name: "paused / pauseOnHover",
        type: "boolean",
        default: "false / false",
        description: "Stop where it is, always or while the pointer or focus is on it.",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "What sits still in the middle: an icon, a number, a short word.",
      },
    ],
    examples: [
      {
        name: "circular-text-seal",
        title: "As a seal",
        description: "Padding and a background turn the ring into a sticker on a product card.",
        code: `<CircularText
  text="Thrown by hand · Fired twice ·"
  size={136}
  duration={40}
  reverse
  className="absolute -top-8 -end-12 rounded-full bg-foreground p-2.5 text-background"
>
  <span className="font-semibold text-3xl">27</span>
</CircularText>`,
      },
      {
        name: "circular-text-play",
        title: "Around a play button",
        description: "The ring names the button, and stops under the pointer or on focus.",
        code: `<button type="button" className="rounded-full">
  <CircularText text="Watch the film · 2 min 40 ·" repeat={2} size={180} duration={30} pauseOnHover>
    <span className="grid size-24 place-items-center rounded-full bg-white/15">
      <PlayIcon />
    </span>
  </CircularText>
</button>`,
      },
    ],
  },
];
