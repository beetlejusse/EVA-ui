import { HUGEICONS_DEPS, type RegistryEntry, uiItem } from "./define";

/**
 * Controls and data: the dock, segmented control, and buttons that respond,
 * then the pieces that present code, terminals, trees, feeds, and features.
 */
export const controlEntries: RegistryEntry[] = [
  {
    category: "navigation",
    isNew: true,
    item: uiItem({
      name: "dock",
      title: "Dock",
      description:
        "A toolbar of icons that swell under the pointer and push their neighbors aside, while the page around it stays still. Arrow keys move through it, tooltips name the items, and touch and reduced motion get it without the swelling.",
      dependencies: ["@radix-ui/react-slot"],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "label",
        type: "string",
        default: '"Dock"',
        description: "Dock: accessible name of the toolbar.",
      },
      {
        name: "magnify",
        type: "number",
        default: "1.6",
        description: "Dock: scale of the item right under the pointer. 1 turns the swelling off.",
      },
      {
        name: "range",
        type: "number",
        default: "120",
        description: "Dock: how far from the pointer items still swell, in pixels.",
      },
      {
        name: "orientation",
        type: '"horizontal" | "vertical"',
        default: '"horizontal"',
        description: "Dock: a row or a column. The arrow keys follow.",
      },
      {
        name: "flip",
        type: "boolean",
        default: "false",
        description:
          "Dock: swell the other way, for a dock at the top of the page or at the end of a row.",
      },
      {
        name: "className",
        type: "string",
        description:
          "Dock: positions it and sets the corner radius. The painted surface is a child with the slot dock-surface, which grows with the items.",
      },
      {
        name: "label",
        type: "string",
        required: true,
        description: "DockItem: its accessible name, shown as a tooltip on hover and focus.",
      },
      {
        name: "href / onClick",
        type: "string / (event) => void",
        description: "DockItem: with href it is a link, otherwise a button.",
      },
      {
        name: "active",
        type: "boolean",
        default: "false",
        description: "DockItem: mark it as open or current with a dot, and for assistive tech.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description:
          "DockItem: render as the child element, for example a router link around the icon.",
      },
    ],
    examples: [
      {
        name: "dock-vertical",
        title: "Vertical",
        description:
          "A tool palette along the edge of a canvas, with a gentler swell. Extra props reach the button, so a pressed state takes one attribute.",
        code: `<Dock
  label="Tools"
  orientation="vertical"
  magnify={1.4}
  range={90}
  className="-translate-y-1/2 absolute start-4 top-1/2"
>
  {tools.map((item) => (
    <DockItem
      key={item.name}
      label={item.name}
      aria-pressed={tool === item.name}
      onClick={() => setTool(item.name)}
      className="aria-pressed:bg-primary aria-pressed:text-primary-foreground"
    >
      <item.icon />
    </DockItem>
  ))}
  <DockSeparator />
  <DockItem label="Comment">
    <CommentIcon />
  </DockItem>
</Dock>`,
      },
      {
        name: "dock-links",
        title: "Links",
        description:
          "Pass href for plain links, or asChild for a router link. Round it through className; the surface follows.",
        code: `<Dock label="Channels" magnify={1.35} range={80} className="rounded-full">
  <DockItem label="GitHub" href="https://github.com" className="rounded-full bg-transparent">
    <GitHubIcon />
  </DockItem>
  <DockItem label="Changelog" asChild className="rounded-full bg-transparent">
    <Link href="/changelog">
      <HistoryIcon />
    </Link>
  </DockItem>
</Dock>`,
      },
    ],
  },
  {
    category: "forms",
    isNew: true,
    item: uiItem({
      name: "segmented-control",
      title: "Segmented Control",
      description:
        "Pick one of a few options, with a thumb that glides to the choice. Built on native radio buttons, so the arrow keys work and the value submits and resets with a form.",
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "value / defaultValue / onValueChange",
        type: "string / string / (value: string) => void",
        description: "SegmentedControl: controlled and uncontrolled selection.",
      },
      {
        name: "name",
        type: "string",
        description:
          "SegmentedControl: submit the value with the surrounding form under this name. Without it the control stays out of the form data.",
      },
      {
        name: "size",
        type: '"sm" | "default" | "lg"',
        default: '"default"',
        description: "SegmentedControl: 32, 36, or 40 pixels high, like the buttons and inputs.",
      },
      {
        name: "fullWidth",
        type: "boolean",
        default: "false",
        description: "SegmentedControl: fill the container with items of equal width.",
      },
      {
        name: "aria-label / aria-labelledby",
        type: "string",
        description: "SegmentedControl: names the group. Give it one of the two.",
      },
      {
        name: "value",
        type: "string",
        required: true,
        description: "SegmentedControlItem: identifies the option.",
      },
      {
        name: "aria-label",
        type: "string",
        description: "SegmentedControlItem: needed when the item holds only an icon.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Either part: dim the whole control, or a single option.",
      },
    ],
    examples: [
      {
        name: "segmented-control-icons",
        title: "Icons only",
        description: "Give each item an aria-label. Icons and text can also sit side by side.",
        code: `<SegmentedControl aria-label="View" value={view} onValueChange={setView}>
  <SegmentedControlItem value="list" aria-label="List">
    <ListIcon />
  </SegmentedControlItem>
  <SegmentedControlItem value="grid" aria-label="Grid">
    <GridIcon />
  </SegmentedControlItem>
</SegmentedControl>`,
      },
      {
        name: "segmented-control-form",
        title: "In a form",
        description:
          "With a name, the value is part of the form data, and a reset button brings the default back. No state needed.",
        code: `<form action={createLink}>
  <p id="access">Who can open this link</p>
  <SegmentedControl fullWidth name="access" defaultValue="team" aria-labelledby="access">
    <SegmentedControlItem value="private">Only me</SegmentedControlItem>
    <SegmentedControlItem value="team">Team</SegmentedControlItem>
    <SegmentedControlItem value="public">Anyone</SegmentedControlItem>
  </SegmentedControl>
  <Button type="submit">Create link</Button>
  <Button type="reset" variant="ghost">Reset</Button>
</form>`,
      },
    ],
  },
  {
    category: "navigation",
    isNew: true,
    item: uiItem({
      name: "scroll-progress",
      title: "Scroll Progress",
      description:
        "How far down the page, or a scroll container, the reader is: a bar along the top edge, or a ring around a back-to-top button. Scroll-driven CSS, with a small fallback for older browsers.",
      registryDependencies: ["@evaui/utils"],
      css: {
        "@keyframes scroll-progress-bar": {
          from: { transform: "scaleX(0)" },
          to: { transform: "scaleX(1)" },
        },
        "@keyframes scroll-progress-ring": {
          from: { "stroke-dashoffset": "101" },
          to: { "stroke-dashoffset": "0" },
        },
      },
    }),
    props: [
      {
        name: "variant",
        type: '"bar" | "ring"',
        default: '"bar"',
        description:
          "A line that fills from the start edge, or a ring that closes around its children.",
      },
      {
        name: "target",
        type: "RefObject<HTMLElement | null>",
        description:
          "The element that scrolls. Without it the component follows the page, and the bar is fixed to the top of the viewport. With it the bar is placed in the nearest positioned ancestor.",
      },
      {
        name: "thickness",
        type: "number",
        default: "3",
        description: "Width of the line, in pixels.",
      },
      {
        name: "size",
        type: "number",
        default: "44",
        description: "Outer diameter of the ring, in pixels.",
      },
      {
        name: "color",
        type: "string",
        default: '"var(--primary)"',
        description: "Color of the progress. The bar also takes a gradient.",
      },
    ],
    examples: [
      {
        name: "scroll-progress-ring",
        title: "Around a back-to-top button",
        description: "Children sit in the middle of the ring and stay interactive.",
        code: `const list = React.useRef<HTMLDivElement>(null);

<div className="relative">
  <div ref={list} tabIndex={0} className="h-80 overflow-y-auto motion-safe:scroll-smooth">
    {releases}
  </div>
  <ScrollProgress variant="ring" target={list} className="absolute end-4 bottom-4 bg-background">
    <Button
      variant="ghost"
      size="icon"
      aria-label="Back to top"
      className="rounded-full"
      onClick={() => list.current?.scrollTo({ top: 0 })}
    >
      <ArrowUpIcon />
    </Button>
  </ScrollProgress>
</div>`,
      },
      {
        name: "scroll-progress-page",
        title: "For the whole page",
        description:
          "Put it once in your layout. It needs no target, and it runs without JavaScript. The preview stands in for a page.",
        code: `<body>
  <ScrollProgress
    thickness={2}
    color="linear-gradient(to right, var(--chart-4), var(--primary))"
  />
  {children}
</body>`,
      },
    ],
  },
  {
    category: "buttons",
    isNew: true,
    item: uiItem({
      name: "theme-toggle",
      title: "Theme Toggle",
      description:
        "A light and dark switch whose sun turns into a moon, and whose new theme grows out of the button as a circle. Works with next-themes or on its own, and shows the right icon before hydration.",
      registryDependencies: ["@evaui/button", "@evaui/utils"],
    }),
    props: [
      {
        name: "theme",
        type: "string | undefined",
        description:
          'The theme on screen, "light" or "dark". With next-themes, pass resolvedTheme. While it is undefined, the icon and name follow the dark class of the page.',
      },
      {
        name: "onThemeChange",
        type: '(theme: "light" | "dark") => void',
        description:
          "Called with the theme to switch to. Without it, the toggle sets the dark class on <html> and remembers the choice itself.",
      },
      {
        name: "transition",
        type: '"circle" | "none"',
        default: '"circle"',
        description:
          "Reveal the new theme from the button with the View Transitions API, or switch at once. Reduced motion and older browsers always switch at once.",
      },
      {
        name: "size",
        type: '"sm" | "default" | "lg"',
        default: '"default"',
        description: "A square of 32, 36, or 40 pixels.",
      },
      {
        name: "variant",
        type: "ButtonProps['variant']",
        default: '"ghost"',
        description: "Any variant of Button.",
      },
      {
        name: "lightLabel / darkLabel",
        type: "string",
        default: '"Switch to the light theme" / "Switch to the dark theme"',
        description: "Accessible names, by the theme a press leads to.",
      },
      {
        name: "storageKey",
        type: "string",
        default: '"theme"',
        description: "Where the choice is kept in localStorage when there is no onThemeChange.",
      },
    ],
    examples: [
      {
        name: "theme-toggle-next-themes",
        title: "With next-themes",
        description:
          "Pass the resolved theme and the setter. No mounted check is needed: until the theme is known, the icon follows the class that next-themes puts on the page.",
        code: `"use client";

import { useTheme } from "next-themes";

export function HeaderThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return <ThemeToggle size="sm" theme={resolvedTheme} onThemeChange={setTheme} />;
}`,
      },
      {
        name: "theme-toggle-sizes",
        title: "Sizes and variants",
        description:
          "Used without props it manages the page itself. Add a script to the head so a saved dark theme is there from the first paint.",
        code: `<ThemeToggle size="sm" variant="outline" />
<ThemeToggle variant="secondary" />
<ThemeToggle size="lg" variant="default" className="rounded-full" />

// In the <head>, before anything paints:
<script>
  if (localStorage.theme === "dark") document.documentElement.classList.add("dark");
</script>`,
      },
    ],
  },
  {
    category: "buttons",
    isNew: true,
    item: uiItem({
      name: "async-button",
      title: "Async Button",
      description:
        "A button that follows the promise its action returns: a spinner, then a tick that draws itself or a single shake, then its own label again. The width glides between labels, focus stays put, and the result is announced.",
      registryDependencies: ["@evaui/button", "@evaui/spinner", "@evaui/utils"],
      css: {
        "@keyframes async-button-shake": {
          "20%": { transform: "translateX(-5px)" },
          "40%": { transform: "translateX(4px)" },
          "60%": { transform: "translateX(-3px)" },
          "80%": { transform: "translateX(2px)" },
        },
      },
    }),
    props: [
      {
        name: "onClick",
        type: "(event) => void | Promise<unknown>",
        description:
          "The action. When it returns a promise, the button follows it. A rejection shows the error state and goes no further, so report it inside the action.",
      },
      {
        name: "pendingLabel",
        type: "ReactNode",
        description:
          "Label while the promise is pending. Without it the label stays and a spinner takes the place of its icon.",
      },
      {
        name: "successLabel / errorLabel",
        type: "ReactNode",
        default: '"Done" / "Failed"',
        description: "Label once the promise resolves or rejects. Also what is announced.",
      },
      {
        name: "resetAfter",
        type: "number",
        default: "2",
        description:
          "Seconds before the result gives way to the idle label. Infinity keeps it until the next click.",
      },
      {
        name: "state",
        type: '"idle" | "pending" | "success" | "error"',
        description:
          "Drive the state yourself. The promise is then ignored. Style a state through data-state.",
      },
      {
        name: "variant / size",
        type: "ButtonProps",
        default: '"default" / "default"',
        description:
          "The variants and sizes of Button. With size icon only the symbols show, so add an aria-label.",
      },
    ],
    examples: [
      {
        name: "async-button-error",
        title: "When it fails",
        description:
          "Throw inside the action to reach the error state. Here the first try fails and the second one works.",
        code: `async function send() {
  const response = await fetch("/api/invoices/1042/send", { method: "POST" });
  if (!response.ok) throw new Error("The mail server did not answer");
}

<AsyncButton
  variant="outline"
  onClick={send}
  pendingLabel="Sending"
  successLabel="Sent"
  errorLabel="Try again"
  resetAfter={4}
>
  <SendIcon />
  Send
</AsyncButton>`,
      },
      {
        name: "async-button-states",
        title: "Controlled",
        description:
          "Pass the status of a mutation as state. Most data libraries use the same four names.",
        code: `const publish = useMutation({ mutationFn: publishPost });

<AsyncButton
  state={publish.status}
  onClick={() => publish.mutate()}
  pendingLabel="Publishing"
  successLabel="Published"
  errorLabel="Not published"
>
  Publish
</AsyncButton>`,
      },
    ],
  },
  {
    category: "buttons",
    isNew: true,
    item: uiItem({
      name: "copy-button",
      title: "Copy Button",
      description:
        "A button that copies text to the clipboard, turns its icon into a tick, and announces the result. Icon-only or with text, in every button variant, with a fallback for pages without clipboard access.",
      registryDependencies: ["@evaui/button", "@evaui/utils"],
    }),
    props: [
      {
        name: "value",
        type: "string | (() => string)",
        required: true,
        description:
          "Text to copy. Pass a function to compute it at the moment of the click, for example from the page.",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "Visible text beside the icon. Without it the button is icon-only.",
      },
      {
        name: "label",
        type: "string",
        default: '"Copy"',
        description:
          "Accessible name of an icon-only button. Say what is copied when a page has several.",
      },
      {
        name: "copiedLabel / failedLabel",
        type: "string",
        default: '"Copied" / "Could not copy"',
        description:
          "What is announced after a click. The first also replaces the visible text for two seconds.",
      },
      {
        name: "onCopy",
        type: "(text: string) => void",
        description: "Called with the text once it is on the clipboard.",
      },
      {
        name: "variant / size",
        type: "ButtonProps",
        default: '"ghost" / "default"',
        description:
          "The variants and sizes of Button. Icon-only buttons stay square at each size.",
      },
    ],
    examples: [
      {
        name: "copy-button-text",
        title: "With text",
        description:
          "The text and its confirmation share one space, so the button never changes width.",
        code: `<CopyButton value={link} variant="default">Copy link</CopyButton>
<CopyButton value={link} variant="outline" size="sm">Copy as text</CopyButton>
<CopyButton value={\`[Release 4f2c9e](\${link})\`} variant="secondary">
  Copy as Markdown
</CopyButton>
<CopyButton value={link} label="Copy link" variant="outline" size="lg" />`,
      },
      {
        name: "copy-button-computed",
        title: "Computed on click",
        description:
          "Pass a function when the text is expensive, or only known at the moment of copying. Here it reads the live value of a token.",
        code: `<CopyButton
  size="sm"
  label="Copy the value of --primary"
  value={() =>
    getComputedStyle(document.documentElement).getPropertyValue("--primary").trim()
  }
/>`,
      },
    ],
  },
  {
    category: "data display",
    isNew: true,
    item: uiItem({
      name: "code-block",
      title: "Code Block",
      description:
        "Code with a filename, a copy button, line numbers, highlighted and changed lines, and folding. It highlights eight web languages by itself in colors that follow your theme, or takes the output of Shiki.",
      dependencies: HUGEICONS_DEPS,
      registryDependencies: ["@evaui/copy-button", "@evaui/tabs", "@evaui/utils"],
    }),
    props: [
      {
        name: "code",
        type: "string",
        required: true,
        description:
          "The code as plain text. It is what gets copied. Any input is safe: it is rendered as text, never as markup.",
      },
      {
        name: "filename",
        type: "string",
        description:
          "Shown in the header. Its extension sets the language. Without it there is no header, and the copy button floats in the corner.",
      },
      {
        name: "language",
        type: '"ts" | "tsx" | "js" | "jsx" | "json" | "css" | "html" | "bash" | "text"',
        default: "from the filename",
        description: "What to highlight the code as.",
      },
      {
        name: "lineNumbers",
        type: "boolean",
        default: "false",
        description: "Number the lines. The numbers are never part of a selection or a copy.",
      },
      {
        name: "highlightLines",
        type: "number[] | string",
        description: 'Lines to call out: [3, 7], or with ranges "3, 7-9".',
      },
      {
        name: "addedLines / removedLines",
        type: "number[] | string",
        description:
          "Lines marked with a plus or a minus sign. Removed lines are left out of the copy.",
      },
      {
        name: "maxLines",
        type: "number",
        description: "Fold longer code after this many lines, with a button to show the rest.",
      },
      {
        name: "html",
        type: "string",
        description:
          "Ready-made highlighted markup, for example from Shiki. It is inserted without sanitizing, so only pass the output of a highlighter that escapes the code it is given.",
      },
      {
        name: "files",
        type: "(CodeBlockFile & { filename: string })[]",
        required: true,
        description:
          "CodeBlockTabs: the files, each with the options above. Numbering and folding are set once for all of them.",
      },
      {
        name: "defaultFile / label",
        type: "string",
        default: 'the first file / "Files"',
        description: "CodeBlockTabs: the file shown first, and the name of the list of tabs.",
      },
    ],
    examples: [
      {
        name: "code-block-tabs",
        title: "Several files",
        description:
          "CodeBlockTabs shows one file at a time. The copy button copies the one on screen.",
        code: `<CodeBlockTabs
  lineNumbers
  files={[
    { filename: "app/page.tsx", code: page, highlightLines: [6] },
    { filename: "globals.css", code: css },
    { filename: "setup.sh", code: setup },
  ]}
/>`,
      },
      {
        name: "code-block-diff",
        title: "Changed lines",
        description:
          "Signs as well as colors mark the change, and assistive tech hears it too. Copying gives the new version.",
        code: `<CodeBlock
  filename="save-button.tsx"
  code={code}
  removedLines="2, 4-6"
  addedLines="7-9"
/>`,
      },
      {
        name: "code-block-fold",
        title: "Folded",
        description:
          "Long code starts folded. For a highlighter of your own, render its markup on the server and pass it as html.",
        code: `<CodeBlock code={page} language="html" maxLines={8} />

// With Shiki, in a server component:
const html = await codeToHtml(page, { lang: "html", theme: "vitesse-dark" });
<CodeBlock code={page} html={html} maxLines={8} />`,
      },
    ],
  },
  {
    category: "data display",
    isNew: true,
    item: uiItem({
      name: "terminal",
      title: "Terminal",
      description:
        "A terminal window that plays a session: commands type themselves and their output follows line by line, starting when it scrolls into view. Its height is reserved from the start, and screen readers get the whole transcript.",
      registryDependencies: ["@evaui/copy-button", "@evaui/utils"],
      css: {
        "@keyframes terminal-caret": {
          "50%": { opacity: 0 },
        },
      },
    }),
    props: [
      {
        name: "title",
        type: "string",
        default: '"Terminal"',
        description: "Terminal: text in the title bar, and its accessible name.",
      },
      {
        name: "speed",
        type: "number",
        default: "28",
        description: "Terminal: characters typed per second.",
      },
      {
        name: "loop / paused",
        type: "boolean",
        default: "false / false",
        description:
          "Terminal: start over after the last line, and hold the session where it is. Offer a pause control with a loop. It also waits off screen and in hidden tabs.",
      },
      {
        name: "copy",
        type: "boolean",
        default: "false",
        description: "Terminal: add a button that copies the commands, and only the commands.",
      },
      {
        name: "prompt",
        type: "string",
        default: '"$"',
        description: "Terminal / TerminalCommand: printed before a command. Never copied.",
      },
      {
        name: "children",
        type: "string",
        required: true,
        description: "TerminalCommand: the command, as plain text.",
      },
      {
        name: "children",
        type: "ReactNode",
        required: true,
        description:
          "TerminalOutput: text or elements. A string with line breaks appears line by line.",
      },
      {
        name: "delay",
        type: "number",
        default: "0.12",
        description:
          "TerminalOutput: seconds before it appears. Use more where the program would be working.",
      },
    ],
    examples: [
      {
        name: "terminal-loop",
        title: "Looping",
        description:
          "Give a loop a pause control. The dark class keeps the window dark on a light page.",
        code: `<Terminal className="dark" title="tests" loop paused={paused} speed={34}>
  <TerminalCommand>bun test --watch</TerminalCommand>
  <TerminalOutput delay={0.5} className="text-emerald-400">
    {"âœ“ tree keeps focus when a folder closes\\nâœ“ feed drops its oldest item"}
  </TerminalOutput>
  <TerminalOutput className="text-destructive">âœ— dock wraps around</TerminalOutput>
</Terminal>
<Button onClick={() => setPaused(!paused)}>{paused ? "Play" : "Pause"}</Button>`,
      },
      {
        name: "terminal-prompt",
        title: "Prompt and rich output",
        description: "Set any prompt. Output takes elements, such as a table or a link.",
        code: `<Terminal title="ssh ada@evaui.dev" prompt="ada@evaui ~">
  <TerminalCommand>deploy status</TerminalCommand>
  <TerminalOutput delay={0.5}>
    <table>{rows}</table>
  </TerminalOutput>
  <TerminalCommand>deploy open web</TerminalCommand>
</Terminal>`,
      },
    ],
  },
  {
    category: "data display",
    isNew: true,
    item: uiItem({
      name: "tree-view",
      title: "Tree View",
      description:
        "Files, folders, or any other hierarchy, drawn from data. Branches open by their own height, guides show the depth, and the keyboard does everything a file explorer should, with type-ahead.",
      dependencies: HUGEICONS_DEPS,
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "items",
        type: "TreeItem[]",
        required: true,
        description:
          "The hierarchy. Each item has an id and a label, and optionally an icon, children, disabled, and trailing content such as a count.",
      },
      {
        name: "expanded / defaultExpanded / onExpandedChange",
        type: "string[] / string[] / (ids: string[]) => void",
        description: "Ids of the open items, controlled or uncontrolled.",
      },
      {
        name: "selected / defaultSelected / onSelectedChange",
        type: "string | null / string | null / (id: string) => void",
        description:
          "Id of the selected item, controlled or uncontrolled. Branches can be selected too.",
      },
      {
        name: "renderItem",
        type: "(item, { level, branch, expanded, selected }) => ReactNode",
        description:
          "Draws the inside of a row in place of the icon and label. Keep the label in it: it is the accessible name.",
      },
      {
        name: "aria-label / aria-labelledby",
        type: "string",
        description: "Names the tree. Give it one of the two.",
      },
      {
        name: "--tree-indent",
        type: "CSS length",
        default: "1rem",
        description: "The step per level, set through className: [--tree-indent:1.5rem].",
      },
    ],
    examples: [
      {
        name: "tree-view-controlled",
        title: "Controlled branches",
        description: "Keep the open ids in state to open or close everything at once.",
        code: `const [expanded, setExpanded] = React.useState(["motion"]);

<Button onClick={() => setExpanded(guides.map((guide) => guide.id))}>Open all</Button>
<Button onClick={() => setExpanded([])}>Close all</Button>
<TreeView
  aria-label="Guides"
  items={guides}
  expanded={expanded}
  onExpandedChange={setExpanded}
/>`,
      },
      {
        name: "tree-view-custom",
        title: "Custom rows",
        description: "Any hierarchy works. Draw the rows yourself; focus and keys stay the same.",
        code: `<TreeView
  aria-label="Organization"
  className="[--tree-indent:1.375rem]"
  items={people}
  defaultExpanded={["studio", "design"]}
  renderItem={(item, { branch }) => (
    <>
      {branch ? <TeamIcon /> : <Initials name={item.label} />}
      <span className="truncate">{item.label}</span>
    </>
  )}
/>`,
      },
    ],
  },
  {
    category: "data display",
    isNew: true,
    item: uiItem({
      name: "animated-list",
      title: "Animated List",
      description:
        "A live feed whose new items slide in and push the rest along, while the oldest fade out at the other end. Pure CSS: add an item to the children and it animates.",
      registryDependencies: ["@evaui/utils"],
      css: {
        "@keyframes animated-list-ready": {
          to: { "--animated-list-rows": "0fr", "--animated-list-opacity": "0" },
        },
      },
    }),
    props: [
      {
        name: "children",
        type: "ReactNode",
        required: true,
        description: "The items. Give each a stable key: a new key is a new arrival.",
      },
      {
        name: "from",
        type: '"top" | "bottom"',
        default: '"top"',
        description:
          "Where new items appear. From the top, the first child is the newest; from the bottom, the last.",
      },
      {
        name: "max",
        type: "number",
        description: "How many items to show. Older ones fade out at the other end.",
      },
      {
        name: "gap",
        type: "string",
        default: '"0.75rem"',
        description: "Space between items. Use this in place of a gap class, so it opens too.",
      },
      {
        name: "duration",
        type: "number",
        default: "0.5",
        description: "Seconds an item takes to arrive or leave.",
      },
      {
        name: "aria-live",
        type: '"off" | "polite"',
        description:
          "The list announces nothing by itself. Pass polite when arrivals matter and are slow enough to listen to.",
      },
    ],
    examples: [
      {
        name: "animated-list-bottom",
        title: "From the bottom",
        description:
          "For logs and chats: keep the natural order, and the oldest lines leave at the top.",
        code: `<div className="flex h-44 flex-col justify-end">
  <AnimatedList from="bottom" max={6} gap="0.25rem" duration={0.35}>
    {lines.map((line) => (
      <p key={line.id} className="font-mono text-sm">{line.text}</p>
    ))}
  </AnimatedList>
</div>`,
      },
      {
        name: "animated-list-live",
        title: "Announced",
        description:
          "Arrivals that follow from an action, one at a time, are a good fit for a polite live region.",
        code: `<Button onClick={inviteNext}>Invite the next guest</Button>
<AnimatedList aria-live="polite" aria-label="Guests" gap="0">
  {guests.map((guest) => (
    <Guest key={guest.id} {...guest} />
  ))}
</AnimatedList>`,
      },
    ],
  },
  {
    category: "layout",
    isNew: true,
    item: uiItem({
      name: "bento-grid",
      title: "Bento Grid",
      description:
        "A mosaic of feature cards that cover one or more columns and rows. It answers to its own width with container queries, from one column to as many as you set, and works in server components.",
      dependencies: ["@radix-ui/react-slot"],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "columns",
        type: "number",
        default: "3",
        description:
          "BentoGrid: columns from a width of 48rem. The grid has two from 32rem, and one below that.",
      },
      {
        name: "className",
        type: "string",
        description:
          "BentoGrid: also sets the gap and the row height, for example gap-6 or auto-rows-[18rem]. By default all rows are as high as the tallest.",
      },
      {
        name: "colSpan / rowSpan",
        type: "number",
        default: "1 / 1",
        description:
          "BentoCard: columns and rows to cover. A wide card covers at most two columns while the grid has two, and one when it is stacked.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description:
          "BentoCard / BentoCardTitle: render as the child element, for example a link for the card or an <h3> for the title.",
      },
      {
        name: "BentoCardMedia",
        type: "React.HTMLAttributes<HTMLDivElement>",
        description:
          "The picture of a card. It fills the height the text leaves; add aria-hidden when it only decorates.",
      },
    ],
    examples: [
      {
        name: "bento-grid-rows",
        title: "Tall cards",
        description: "Four columns with a fixed row height. Parts can come in any order.",
        code: `<BentoGrid columns={4} className="auto-rows-[9.5rem] gap-3">
  <BentoCard colSpan={2} rowSpan={2}>
    <BentoCardHeader>
      <BentoCardDescription>Focus time this week</BentoCardDescription>
      <BentoCardTitle className="text-3xl">21 h 40 m</BentoCardTitle>
    </BentoCardHeader>
    <BentoCardMedia aria-hidden="true">
      <WeekChart />
    </BentoCardMedia>
  </BentoCard>
  <BentoCard rowSpan={2}>{nextUp}</BentoCard>
  <BentoCard>{merged}</BentoCard>
  <BentoCard>{wait}</BentoCard>
</BentoGrid>`,
      },
      {
        name: "bento-grid-links",
        title: "Cards as links",
        description:
          "With asChild the whole card is the link, with hover and focus styles included.",
        code: `<BentoGrid>
  <BentoCard asChild className="p-5">
    <Link href="/docs/install">
      <TerminalIcon />
      <BentoCardHeader className="p-0 pt-12">
        <BentoCardTitle>Install</BentoCardTitle>
        <BentoCardDescription>Add your first component in a minute.</BentoCardDescription>
      </BentoCardHeader>
    </Link>
  </BentoCard>
</BentoGrid>`,
      },
    ],
  },
];
