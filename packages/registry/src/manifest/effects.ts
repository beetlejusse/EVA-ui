import { HUGEICONS_DEPS, type RegistryEntry, uiItem } from "./define";

/** One pose of a coverflow item: how far it moves in, sinks back, and turns. */
const turned = (x: number, z: number, turn: string, shade: string) => ({
  transform: `perspective(calc(var(--coverflow-width) * 3.5)) translateX(calc(var(--coverflow-width) * ${x})) translateZ(calc(var(--coverflow-width) * ${z})) rotateY(${turn})`,
  filter: `brightness(${shade})`,
});
const toLeft = "calc(var(--coverflow-rotate) * -1)";
const toRight = "var(--coverflow-rotate)";
const near = "calc(1 - var(--coverflow-shade))";
const far = "calc(1 - var(--coverflow-shade) * 1.8)";

/** Movement, depth, and light for ordinary content, and frames for media. */
export const effectEntries: RegistryEntry[] = [
  {
    category: "motion",
    isNew: true,
    item: uiItem({
      name: "reveal",
      title: "Reveal",
      description:
        "Content that enters when it scrolls into view, one element at a time or as a staggered group. It stays visible in print and without JavaScript, and fades in place under reduced motion.",
      dependencies: ["@radix-ui/react-slot"],
      registryDependencies: ["@evaui/utils"],
      css: {
        "@keyframes reveal": {
          from: {
            opacity: 0,
            transform: "translate(var(--reveal-x), var(--reveal-y)) scale(var(--reveal-scale))",
            filter: "var(--reveal-filter)",
          },
        },
        "@keyframes reveal-fade": {
          from: { opacity: 0 },
        },
      },
    }),
    props: [
      {
        name: "from",
        type: '"bottom" | "top" | "start" | "end" | "none"',
        default: '"bottom"',
        description:
          "Side it enters from. start and end follow the reading direction; none only fades.",
      },
      {
        name: "distance / blur",
        type: "number",
        default: "24 / 0",
        description: "How far it travels and the blur it starts with, in pixels.",
      },
      {
        name: "scale",
        type: "number",
        default: "1",
        description: "Size it starts at. 1 is full size.",
      },
      {
        name: "duration / delay",
        type: "number",
        default: "0.7 / 0",
        description: "Seconds it takes to enter, and to wait once it is in view.",
      },
      {
        name: "once",
        type: "boolean",
        default: "true",
        description: "Enter once and stay. When false, it enters again on every visit.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description: "Use the child element itself instead of a <div> around it.",
      },
      {
        name: "stagger (RevealGroup)",
        type: "number",
        default: "0.08",
        description:
          "Seconds between one direct child and the next. The group takes all the props above too.",
      },
    ],
    examples: [
      {
        name: "reveal-sides",
        title: "From the sides",
        description: "start and end swap sides in right-to-left layouts.",
        code: `<Reveal from="start" distance={48}>
  <h2>Plans that change when the weather does</h2>
</Reveal>
<Reveal from="end" distance={48} scale={0.96} delay={0.12}>
  <Itinerary />
</Reveal>`,
      },
      {
        name: "reveal-every-time",
        title: "On every visit",
        description: "With once set to false, items reset off screen and enter again.",
        code: `<ol className="space-y-12">
  {milestones.map((item) => (
    <Reveal key={item.year} asChild once={false} distance={40}>
      <li>{item.name}</li>
    </Reveal>
  ))}
</ol>`,
      },
    ],
  },
  {
    category: "effects",
    isNew: true,
    item: uiItem({
      name: "spotlight-card",
      title: "Spotlight Card",
      description:
        "A surface with a soft light under the pointer and a border that brightens where the light touches it. Cards in a group share one light, so neighboring borders glow as the pointer passes between them.",
      dependencies: ["@radix-ui/react-slot"],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "size",
        type: "number",
        default: "360",
        description: "Diameter of the light, in pixels.",
      },
      {
        name: "color",
        type: "string",
        default: '"var(--primary)"',
        description: "Color of the light. Any CSS color.",
      },
      {
        name: "intensity",
        type: "number",
        default: "1",
        description: "Strength of the light. 1 is the tuned default, 0 turns it off.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description: "Render as the child element, for example a link.",
      },
      {
        name: "SpotlightGroup",
        type: "size, color, intensity, asChild",
        description: "Shares the light between its cards and sets defaults for all of them.",
      },
    ],
    examples: [
      {
        name: "spotlight-card-link",
        title: "As a link",
        description: "Keyboard focus lights the card from its center.",
        code: `<SpotlightCard asChild>
  <a href="/guides/motion">
    <span>Guide, 8 minutes</span>
    <span>Motion that survives a design review</span>
  </a>
</SpotlightCard>`,
      },
      {
        name: "spotlight-card-color",
        title: "Color and size",
        description: "The group sets the size and strength, and each card its own color.",
        code: `<SpotlightGroup size={460} intensity={1.3} className="grid gap-3 sm:grid-cols-3">
  <SpotlightCard color="var(--chart-2)">Solo</SpotlightCard>
  <SpotlightCard color="var(--chart-1)">Team</SpotlightCard>
  <SpotlightCard color="var(--chart-5)">Studio</SpotlightCard>
</SpotlightGroup>`,
      },
    ],
  },
  {
    category: "effects",
    isNew: true,
    item: uiItem({
      name: "tilt-card",
      title: "Tilt Card",
      description:
        "A card that turns in 3D to face the pointer, with a light sliding across it and layers that float above its surface. It settles flat with no transform left, so text stays crisp.",
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "max",
        type: "number",
        default: "10",
        description: "Steepest angle in degrees, reached when the pointer is at an edge.",
      },
      {
        name: "perspective",
        type: "number",
        default: "900",
        description: "Distance of the viewer, in pixels. Smaller is more dramatic.",
      },
      {
        name: "scale",
        type: "number",
        default: "1.02",
        description: "Size while the pointer is over the card.",
      },
      {
        name: "glare",
        type: "number",
        default: "0.5",
        description: "Strength of the moving light, from 0 (none) to 1.",
      },
      {
        name: "reverse",
        type: "boolean",
        default: "false",
        description: "Rise toward the pointer instead of turning to face it.",
      },
      {
        name: "depth (TiltLayer)",
        type: "number",
        default: "40",
        description: "How far the layer floats above the surface, in pixels.",
      },
    ],
    examples: [
      {
        name: "tilt-card-poster",
        title: "Poster",
        description:
          "Clip full-bleed artwork in its own element. overflow-hidden on the card itself would flatten the layers.",
        code: `<TiltCard max={14} glare={0.7} className="aspect-[3/4] w-72 rounded-xl p-6">
  <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
    <Artwork />
  </div>
  <TiltLayer depth={28} className="absolute inset-x-0 top-1/4">
    <Sun />
  </TiltLayer>
  <TiltLayer depth={64}>Late Swim</TiltLayer>
</TiltCard>`,
      },
      {
        name: "tilt-card-interface",
        title: "Subtle, for interface cards",
        description: "A small angle, no growth, and a surface that rises toward the pointer.",
        code: `<TiltCard
  reverse
  max={6}
  perspective={1200}
  scale={1}
  glare={0.3}
  className="rounded-xl border bg-card p-6"
>
  <TiltLayer depth={24}>Accessibility audit</TiltLayer>
  <AuditResults />
</TiltCard>`,
      },
    ],
  },
  {
    category: "effects",
    isNew: true,
    item: uiItem({
      name: "magnetic",
      title: "Magnetic",
      description:
        "Pulls its child toward the pointer from a little outside its edge, and lets it spring back. Touch, keyboard, and reduced-motion users get a still element.",
      dependencies: ["@radix-ui/react-slot"],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "strength",
        type: "number",
        default: "0.35",
        description: "Share of the distance to the pointer that the child covers, from 0 to 1.",
      },
      {
        name: "range",
        type: "number",
        default: "60",
        description: "How far past its edges the pull starts, in pixels.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description:
          "Move the child element itself. While it moves, only its colors, shadow, and opacity keep their transitions.",
      },
      {
        name: "--magnetic-x / --magnetic-y",
        type: "CSS length",
        description: "The current offset, for moving something inside further than the rest.",
      },
    ],
    examples: [
      {
        name: "magnetic-toolbar",
        title: "Icon buttons",
        description: "A short range keeps neighbors from moving together.",
        code: `<div className="flex gap-2 rounded-full border bg-card p-2">
  {actions.map((action) => (
    <Magnetic key={action.label} range={24} strength={0.45}>
      <Button variant="ghost" size="icon" aria-label={action.label}>
        {action.icon}
      </Button>
    </Magnetic>
  ))}
</div>`,
      },
      {
        name: "magnetic-as-child",
        title: "Links, without a wrapper",
        code: `<nav className="flex gap-12">
  {pages.map((page) => (
    <Magnetic key={page.href} asChild strength={0.3} range={40}>
      <a href={page.href}>{page.title}</a>
    </Magnetic>
  ))}
</nav>`,
      },
    ],
  },
  {
    category: "effects",
    isNew: true,
    item: uiItem({
      name: "progressive-blur",
      title: "Progressive Blur",
      description:
        "An edge where content goes smoothly from sharp to blurred, for the end of a scroll area or the space under a sticky bar. A few masked layers of CSS that work in server components.",
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "side",
        type: '"top" | "bottom" | "start" | "end"',
        default: '"bottom"',
        description: "Edge that ends up blurred. Set the reach with a height or width class.",
      },
      {
        name: "blur",
        type: "number",
        default: "24",
        description: "Blur at the very edge, in pixels.",
      },
      {
        name: "steps",
        type: "number",
        default: "6",
        description: "Number of layers. More is smoother and costs more to paint.",
      },
    ],
    examples: [
      {
        name: "progressive-blur-image",
        title: "Under a caption",
        description:
          "Round the image with clip-path instead of overflow-hidden, so the page behind its corners is not blurred in.",
        code: `<figure className="relative [clip-path:inset(0_round_1.25rem)]">
  <img src="/terraces.jpg" alt="Terraced tea fields under a low sun" />
  <ProgressiveBlur blur={32} className="h-[46%] bg-linear-to-t from-black/45" />
  <figcaption className="absolute inset-x-6 bottom-5 text-white">
    The morning pick
  </figcaption>
</figure>`,
      },
      {
        name: "progressive-blur-sides",
        title: "On the sides",
        code: `<div className="relative overflow-hidden rounded-2xl border">
  <ul className="flex gap-3 overflow-x-auto px-24 py-6">…</ul>
  <ProgressiveBlur side="start" blur={16} />
  <ProgressiveBlur side="end" blur={16} />
</div>`,
      },
    ],
  },
  {
    category: "effects",
    isNew: true,
    item: uiItem({
      name: "card-stack",
      title: "Card Stack",
      description:
        "A deck to throw through: drag or flick the top card and it flies off and returns to the bottom. The arrow keys and optional buttons do the same, and it follows the carousel pattern for assistive tech.",
      dependencies: HUGEICONS_DEPS,
      registryDependencies: ["@evaui/utils", "@evaui/button"],
    }),
    props: [
      {
        name: "items / renderCard",
        type: "T[] / (item: T, index: number) => ReactNode",
        description: "Data for the cards and how to draw one. Or pass the cards as children.",
      },
      {
        name: "visible",
        type: "number",
        default: "3",
        description: "How many cards are in sight, the top one included.",
      },
      {
        name: "loop",
        type: "boolean",
        default: "true",
        description:
          "Put a thrown card back at the bottom. When false, the deck ends with its last card.",
      },
      {
        name: "onChange",
        type: "(index: number) => void",
        description: "Called with the index of the new top card.",
      },
      {
        name: "controls",
        type: "boolean",
        default: "false",
        description: "Show previous and next buttons, plus play and pause with autoPlay.",
      },
      {
        name: "autoPlay",
        type: "number",
        default: "0",
        description:
          "Seconds each card stays on top. Waits during hover and focus, and stays off under reduced motion.",
      },
      {
        name: "paused",
        type: "boolean",
        default: "false",
        description: "Hold the automatic advance from your own control.",
      },
      {
        name: "aria-label",
        type: "string",
        description: "Names the deck for assistive tech. Always set it.",
      },
    ],
    examples: [
      {
        name: "card-stack-finite",
        title: "With an end",
        description: "Thrown cards are gone, and the last one gives a little when pulled.",
        code: `<CardStack aria-label="Italian words for today" controls loop={false}>
  {words.map((word) => (
    <WordCard key={word.id} {...word} />
  ))}
</CardStack>`,
      },
      {
        name: "card-stack-auto-play",
        title: "Advancing by itself",
        description: "Anything that moves on its own needs a way to stop it. controls adds one.",
        code: `<CardStack aria-label="What is new" autoPlay={3} controls>
  {updates.map((update) => (
    <UpdateCard key={update.title} {...update} />
  ))}
</CardStack>`,
      },
    ],
  },
  {
    category: "motion",
    isNew: true,
    item: uiItem({
      name: "stacking-cards",
      title: "Stacking Cards",
      description:
        "Full-width cards that stick and pile up as the page scrolls, each shrinking and dimming a little under the next. Sticky positioning and a view timeline, with no JavaScript.",
      registryDependencies: ["@evaui/utils"],
      css: {
        "@keyframes stacking-cards": {
          to: {
            transform: "scale(calc(1 - var(--stacking-left) * var(--stacking-scale)))",
            filter: "brightness(calc(1 - var(--stacking-left) * var(--stacking-shade)))",
          },
        },
      },
    }),
    props: [
      {
        name: "top",
        type: "number",
        default: "24",
        description: "Where the first card sticks, in pixels. Clear a fixed header with it.",
      },
      {
        name: "peek",
        type: "number",
        default: "14",
        description: "How much of each card stays in sight above the next one, in pixels.",
      },
      {
        name: "scale",
        type: "number",
        default: "0.04",
        description: "How much a card shrinks for every card on top of it. 0 turns it off.",
      },
      {
        name: "gap",
        type: "number",
        default: "24",
        description: "Space between the cards before they stack, in pixels.",
      },
    ],
    examples: [
      {
        name: "stacking-cards-index",
        title: "Titles stay in sight",
        description: "With peek set to the height of a header, the pile turns into an index.",
        code: `<StackingCards top={0} peek={48} scale={0} gap={16}>
  {folders.map((folder) => (
    <StackingCard key={folder.name}>
      <h3 className="flex h-12 items-center px-4">{folder.name}</h3>
      <FolderContents {...folder} />
    </StackingCard>
  ))}
</StackingCards>`,
      },
    ],
  },
  {
    category: "media",
    isNew: true,
    item: uiItem({
      name: "compare-slider",
      title: "Compare Slider",
      description:
        "Two versions of one thing under a draggable divider. The control is a real range input over the whole area, so it works with the keyboard, touch, and screen readers.",
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "before / after",
        type: "ReactNode",
        required: true,
        description:
          "The two versions, stacked exactly. Any content, with the same proportions and its own text alternative.",
      },
      {
        name: "value / defaultValue",
        type: "number",
        default: "undefined / 50",
        description: "Position of the divider, from 0 to 100, controlled or not.",
      },
      {
        name: "onValueChange",
        type: "(value: number) => void",
        description: "Called with the new position while the divider moves.",
      },
      {
        name: "orientation",
        type: '"horizontal" | "vertical"',
        default: '"horizontal"',
        description: "Direction the divider moves in.",
      },
      {
        name: "beforeLabel / afterLabel",
        type: "ReactNode",
        description: "Small captions, covered together with their side.",
      },
      {
        name: "aria-label",
        type: "string",
        default: '"Comparison position"',
        description: "Accessible name of the slider.",
      },
    ],
    examples: [
      {
        name: "compare-slider-wireframe",
        title: "Controlled",
        description: "Buttons can move the divider too, and it glides to the new position.",
        code: `const [value, setValue] = React.useState(38);

<CompareSlider
  aria-label="Wireframe and finished interface"
  value={value}
  onValueChange={setValue}
  before={<Wireframe />}
  after={<Interface />}
/>
<Button onClick={() => setValue(0)}>Finished</Button>`,
      },
      {
        name: "compare-slider-vertical",
        title: "Vertical",
        description: "The before side is on top, and the up and down arrows move the divider.",
        code: `<CompareSlider
  orientation="vertical"
  aria-label="Receipt and the data read from it"
  before={<ParsedReceipt />}
  after={<ScannedReceipt />}
/>`,
      },
    ],
  },
  {
    category: "media",
    isNew: true,
    item: uiItem({
      name: "coverflow",
      title: "Coverflow",
      description:
        "A horizontal gallery where the centered item faces you and its neighbors turn away in depth. Native scroll snapping with CSS view timelines, and a flat, fully usable row where those are missing.",
      dependencies: HUGEICONS_DEPS,
      registryDependencies: ["@evaui/utils", "@evaui/button"],
      css: {
        "@keyframes coverflow-turn": {
          "0%": turned(-2.7, -0.9, toLeft, far),
          "40%": {
            ...turned(-0.3, -0.42, toLeft, near),
            "animation-timing-function": "cubic-bezier(0.45, 0, 0.55, 1)",
          },
          "50%": {
            ...turned(0, 0, "0deg", "1"),
            "animation-timing-function": "cubic-bezier(0.45, 0, 0.55, 1)",
          },
          "60%": turned(0.3, -0.42, toRight, near),
          "100%": turned(2.7, -0.9, toRight, far),
        },
        "@keyframes coverflow-order": {
          "0%, 100%": { "z-index": 0 },
          "50%": { "z-index": 10 },
        },
        "@keyframes coverflow-fade": {
          "0%, 100%": { opacity: 0.25 },
          "50%": { opacity: 1 },
        },
      },
    }),
    props: [
      {
        name: "itemWidth",
        type: "number",
        default: "240",
        description: "Width of an item, in pixels. It shrinks to fit narrow containers.",
      },
      {
        name: "rotate",
        type: "number",
        default: "40",
        description: "How far the neighbors turn away, in degrees. 0 keeps the depth only.",
      },
      {
        name: "defaultIndex",
        type: "number",
        default: "0",
        description: "Index of the item that starts in the center.",
      },
      {
        name: "onIndexChange",
        type: "(index: number) => void",
        description: "Called with the index of the item that arrives in the center.",
      },
      {
        name: "controls",
        type: "boolean",
        default: "false",
        description: "Show previous and next buttons under the gallery.",
      },
      {
        name: "caption",
        type: "ReactNode",
        description: "Text between the buttons, announced when it changes.",
      },
      {
        name: "aria-label",
        type: "string",
        description: "Names the gallery for assistive tech. Always set it.",
      },
    ],
    examples: [
      {
        name: "coverflow-angle",
        title: "A gentler angle",
        code: `<Coverflow aria-label="Type specimens" itemWidth={210} rotate={22} defaultIndex={2}>
  {specimens.map((specimen) => (
    <CoverflowItem key={specimen.name}>
      <Specimen {...specimen} />
    </CoverflowItem>
  ))}
</Coverflow>`,
      },
      {
        name: "coverflow-flat",
        title: "Links, without the turn",
        description:
          "Clicking a link at the side brings it to the center first. Clicking it there follows it.",
        code: `<Coverflow aria-label="Talks" itemWidth={340} rotate={0} controls>
  {talks.map((talk) => (
    <CoverflowItem key={talk.href}>
      <a href={talk.href}>{talk.title}</a>
    </CoverflowItem>
  ))}
</Coverflow>`,
      },
    ],
  },
  {
    category: "media",
    isNew: true,
    item: uiItem({
      name: "device-frame",
      title: "Device Frame",
      description:
        "A neutral browser window and phone for screenshots and live interfaces. Drawn in CSS from your tokens, so both follow the theme and stay crisp at any width.",
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "url (BrowserFrame)",
        type: "string",
        description: "Address shown in the toolbar. Plain text, not a link.",
      },
      {
        name: "controls (BrowserFrame)",
        type: "boolean",
        default: "true",
        description: "Show the window buttons and the navigation arrows.",
      },
      {
        name: "bleed (PhoneFrame)",
        type: "boolean",
        default: "false",
        description: "Let the content run under the status bar and the home indicator.",
      },
      {
        name: "children",
        type: "ReactNode",
        description:
          "The page or the screen. Inside a phone, cqi units are a hundredth of its width.",
      },
    ],
    examples: [
      {
        name: "device-frame-plain",
        title: "Address bar only",
        code: `<BrowserFrame controls={false} url="evaui.dev/changelog" className="shadow-none">
  <Changelog />
</BrowserFrame>`,
      },
      {
        name: "device-frame-phones",
        title: "Phones",
        description:
          "Set only a width. With bleed, the status bar takes the text color of the frame.",
        code: `<PhoneFrame className="max-w-56">
  <RunList />
</PhoneFrame>
<PhoneFrame bleed className="max-w-56 text-white">
  <img src="/lock-screen.jpg" alt="" className="size-full object-cover" />
</PhoneFrame>`,
      },
    ],
  },
  {
    category: "effects",
    isNew: true,
    item: uiItem({
      name: "orbit",
      title: "Orbit",
      description:
        "Items circling a center on one or more rings, evenly spaced and always upright. Pure CSS that works in server components.",
      registryDependencies: ["@evaui/utils"],
      css: {
        "@keyframes orbit": {
          to: {
            transform:
              "rotate(calc(var(--orbit-start) + 360deg)) translateX(var(--orbit-radius)) rotate(calc((var(--orbit-start) + 360deg) * -1))",
          },
        },
      },
    }),
    props: [
      {
        name: "paused",
        type: "boolean",
        default: "false",
        description: "Stop every ring where it is. Wire it to a pause control.",
      },
      {
        name: "pauseOnHover",
        type: "boolean",
        default: "false",
        description: "Stop while the pointer is over the orbit or focus is inside it.",
      },
      {
        name: "radius (OrbitRing)",
        type: "number | string",
        default: "120",
        description: "Distance from the center to the items: pixels, or any CSS length.",
      },
      {
        name: "duration (OrbitRing)",
        type: "number",
        default: "30",
        description: "Seconds for one lap.",
      },
      {
        name: "angle (OrbitRing)",
        type: "number",
        default: "0",
        description: "Where the first item starts, in degrees clockwise from the top.",
      },
      {
        name: "reverse / path (OrbitRing)",
        type: "boolean",
        default: "false / true",
        description: "Circle counterclockwise, and draw the ring.",
      },
    ],
    examples: [
      {
        name: "orbit-paused",
        title: "With a pause control",
        code: `<Orbit paused={paused}>
  <p>7 reading now</p>
  <OrbitRing radius={104} duration={36} path={false}>
    {readers.map((reader) => (
      <OrbitItem key={reader.id}>
        <Avatar {...reader} />
      </OrbitItem>
    ))}
  </OrbitRing>
</Orbit>`,
      },
      {
        name: "orbit-horizon",
        title: "Cut in half",
        description: "Clip the box at the center for a backdrop that rises from an edge.",
        code: `<div className="relative h-60 overflow-hidden border-b">
  <Orbit className="absolute top-5 left-1/2 -translate-x-1/2">
    <span className="size-16 rounded-full bg-primary" />
    <OrbitRing radius={70} duration={24}>…</OrbitRing>
    <OrbitRing radius={120} duration={36} reverse>…</OrbitRing>
    <OrbitRing radius={170} duration={48}>…</OrbitRing>
    <OrbitRing radius={220} duration={60} reverse>…</OrbitRing>
  </Orbit>
</div>`,
      },
    ],
  },
  {
    category: "effects",
    isNew: true,
    item: uiItem({
      name: "beam-connector",
      title: "Beam Connector",
      description:
        "A curved line between two elements with a light travelling along it. It measures its route from refs, follows layout changes, and keeps the line without the light under reduced motion.",
      registryDependencies: ["@evaui/utils"],
      css: {
        "@keyframes beam-connector": {
          "0%": {
            "offset-distance": "0%",
            opacity: 1,
            "animation-timing-function": "cubic-bezier(0.4, 0.1, 0.5, 0.95)",
          },
          "66%, 100%": { "offset-distance": "100%", opacity: 1 },
        },
      },
    }),
    props: [
      {
        name: "container",
        type: "RefObject<HTMLElement | null>",
        required: true,
        description: "The positioned element that holds both ends and the connector.",
      },
      {
        name: "from / to",
        type: "RefObject<HTMLElement | null>",
        required: true,
        description: "The elements to connect, center to center. Give them an opaque background.",
      },
      {
        name: "curvature",
        type: "number",
        default: "0.5",
        description: "How strongly the line bends, from 0 (straight) to 1.",
      },
      {
        name: "axis",
        type: '"x" | "y"',
        description: "Direction the line leaves and arrives in. Defaults to the longer side.",
      },
      {
        name: "startOffset / endOffset",
        type: "[x: number, y: number]",
        default: "[0, 0]",
        description: "Shift either end away from the center of its element, in pixels.",
      },
      {
        name: "duration / delay",
        type: "number",
        default: "4 / 0",
        description: "Seconds from one light to the next, and before the first one.",
      },
      {
        name: "color / length",
        type: "string / number",
        default: '"var(--primary)" / 110',
        description: "Color of the light, and its length with the tail in pixels.",
      },
      {
        name: "reverse / paused",
        type: "boolean",
        default: "false / false",
        description: "Send the light from `to` to `from`, and hold it where it is.",
      },
    ],
    examples: [
      {
        name: "beam-connector-two-way",
        title: "There and back",
        description: "Two connectors, moved apart with offsets.",
        code: `<div ref={stage} className="relative flex justify-between">
  <Node ref={client}>Browser</Node>
  <Node ref={server}>Edge</Node>
  <BeamConnector
    container={stage}
    from={client}
    to={server}
    startOffset={[0, -10]}
    endOffset={[0, -10]}
  />
  <BeamConnector
    container={stage}
    from={client}
    to={server}
    startOffset={[0, 10]}
    endOffset={[0, 10]}
    color="var(--chart-2)"
    reverse
  />
</div>`,
      },
      {
        name: "beam-connector-vertical",
        title: "Top to bottom",
        description: "Set the axis when a step is as wide as it is tall.",
        code: `<BeamConnector container={stage} from={push} to={tests} axis="y" curvature={0.7} />
<BeamConnector container={stage} from={push} to={build} axis="y" curvature={0.7} />
<BeamConnector container={stage} from={tests} to={live} axis="y" curvature={0.7} delay={2} />
<BeamConnector container={stage} from={build} to={live} axis="y" curvature={0.7} delay={2} />`,
      },
    ],
  },
];
