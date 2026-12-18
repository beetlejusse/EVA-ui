import { HUGEICONS_DEPS, type RegistryEntry, uiItem } from "./define";

/**
 * The primitives most other components compose: label, input, separator,
 * badge, popover, and dialog.
 */
export const coreEntries: RegistryEntry[] = [
  {
    category: "forms",
    item: uiItem({
      name: "label",
      title: "Label",
      description:
        "An accessible caption for a form control, built on Radix Label. Dims itself alongside a disabled control.",
      dependencies: ["@radix-ui/react-label"],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "htmlFor",
        type: "string",
        description:
          "The id of the control this label names. Omit it when the label wraps the control.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description: "Merge props onto the child element instead of rendering a <label>.",
      },
      {
        name: "...props",
        type: "React.LabelHTMLAttributes<HTMLLabelElement>",
        description: "All native label attributes are forwarded.",
      },
    ],
    examples: [
      {
        name: "label-required",
        title: "Required field",
        description:
          "The asterisk is hidden from assistive tech; the `required` attribute on the input is what gets announced.",
        code: `<div className="grid gap-2">
  <Label htmlFor="name">
    Full name
    <span aria-hidden="true" className="text-destructive">*</span>
  </Label>
  <Input id="name" required />
</div>`,
      },
      {
        name: "label-disabled",
        title: "Disabled control",
        description:
          "Mark the control as a `peer` and place the label after it in the DOM; the label dims when the control is disabled.",
        code: `<div className="grid gap-2">
  <Input id="workspace" className="peer order-2" disabled />
  <Label htmlFor="workspace" className="order-1">
    Workspace
  </Label>
</div>`,
      },
    ],
  },
  {
    category: "forms",
    item: uiItem({
      name: "input",
      title: "Input",
      description:
        "A single-line text field. A styled native input, so every type, attribute, and form library works unchanged.",
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "type",
        type: "React.HTMLInputTypeAttribute",
        default: '"text"',
        description: "Any native input type, including `file`, `date`, `search`, and `password`.",
      },
      {
        name: "aria-invalid",
        type: "boolean",
        description: "Switches the border and focus ring to the destructive color.",
      },
      {
        name: "...props",
        type: "React.InputHTMLAttributes<HTMLInputElement>",
        description: "All native input attributes are forwarded.",
      },
    ],
    examples: [
      {
        name: "input-types",
        title: "Types",
        description:
          "Native types keep their browser behavior, including the file picker and date UI.",
        code: `<div className="grid gap-4">
  <Input type="password" />
  <Input type="file" accept="image/*" />
  <Input type="date" />
</div>`,
      },
      {
        name: "input-states",
        title: "States",
        description:
          "Disabled, read-only, and invalid. Pair `aria-invalid` with `aria-describedby` so the message is announced.",
        code: `<Input placeholder="Disabled" disabled />
<Input defaultValue="Read only" readOnly />
<Input
  type="email"
  defaultValue="ada@evaui"
  aria-invalid="true"
  aria-describedby="email-error"
/>
<p id="email-error" className="text-destructive text-sm">
  Enter a complete email address.
</p>`,
      },
      {
        name: "input-with-icon",
        title: "With an icon or a button",
        description:
          "Position an icon over the padding, or sit the input beside a button in a flex row.",
        code: `<div className="relative">
  <SearchIcon className="-translate-y-1/2 pointer-events-none absolute top-1/2 left-3 size-4 text-muted-foreground" />
  <Input type="search" placeholder="Search components" className="pl-9" />
</div>

<form className="flex gap-2">
  <Input type="email" placeholder="you@company.com" />
  <Button type="submit">Subscribe</Button>
</form>`,
      },
    ],
  },
  {
    category: "layout",
    item: uiItem({
      name: "separator",
      title: "Separator",
      description:
        "A hairline that divides content, horizontally or vertically. Decorative by default, semantic on request.",
      dependencies: ["@radix-ui/react-separator"],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "orientation",
        type: '"horizontal" | "vertical"',
        default: '"horizontal"',
        description: "Direction of the line. A vertical separator takes the height of its row.",
      },
      {
        name: "decorative",
        type: "boolean",
        default: "true",
        description:
          "When true the line is hidden from assistive tech. Set false to announce it as a separator.",
      },
      {
        name: "...props",
        type: "React.HTMLAttributes<HTMLDivElement>",
        description: "All native div attributes are forwarded.",
      },
    ],
    examples: [
      {
        name: "separator-vertical",
        title: "Vertical",
        description: "Give the row a height; the separator stretches to fill it.",
        code: `<div className="flex h-5 items-center gap-4 text-sm">
  <span>Docs</span>
  <Separator orientation="vertical" />
  <span>Components</span>
  <Separator orientation="vertical" />
  <span>Themes</span>
</div>`,
      },
      {
        name: "separator-label",
        title: "With a label",
        description: "Two separators flanking a caption.",
        code: `<div className="flex items-center gap-3">
  <Separator className="flex-1" />
  <span className="text-muted-foreground text-xs uppercase">or continue with</span>
  <Separator className="flex-1" />
</div>`,
      },
    ],
  },
  {
    category: "data display",
    item: uiItem({
      name: "badge",
      title: "Badge",
      description:
        "A compact label for status, counts, and categories, with seven variants and link support through asChild.",
      dependencies: ["@radix-ui/react-slot", "class-variance-authority"],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "variant",
        type: '"default" | "secondary" | "outline" | "destructive" | "success" | "warning" | "info"',
        default: '"default"',
        description: "Visual style of the badge.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description:
          "Merge props onto the child element, e.g. an <a>, instead of rendering a <span>.",
      },
      {
        name: "...props",
        type: "React.HTMLAttributes<HTMLSpanElement>",
        description: "All native span attributes are forwarded.",
      },
    ],
    examples: [
      {
        name: "badge-variants",
        title: "Variants",
        description: "Four theme-token variants and three status colors.",
        code: `<div className="flex flex-wrap gap-2">
  <Badge>Default</Badge>
  <Badge variant="secondary">Secondary</Badge>
  <Badge variant="outline">Outline</Badge>
  <Badge variant="destructive">Destructive</Badge>
  <Badge variant="success">Success</Badge>
  <Badge variant="warning">Warning</Badge>
  <Badge variant="info">Info</Badge>
</div>`,
      },
      {
        name: "badge-count",
        title: "Counts",
        description: "A fixed height and minimum width keep single digits circular.",
        code: `<Badge className="h-5 min-w-5 px-1 tabular-nums">8</Badge>
<Badge variant="destructive" className="h-5 min-w-5 px-1 tabular-nums">
  99+
</Badge>`,
      },
      {
        name: "badge-link",
        title: "As a link",
        description:
          "With asChild the badge styles apply to your anchor, and hover states switch on.",
        code: `<Badge asChild variant="secondary">
  <a href="/changelog">
    Read the changelog <ArrowUpRightIcon />
  </a>
</Badge>`,
      },
    ],
  },
  {
    category: "overlays",
    item: uiItem({
      name: "popover",
      title: "Popover",
      description:
        "A floating panel anchored to a trigger, for small forms and rich content. Collision-aware, focus-managed, and dismissable, built on Radix Popover.",
      dependencies: ["@radix-ui/react-popover"],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "Popover: controlled and uncontrolled open state.",
      },
      {
        name: "modal",
        type: "boolean",
        default: "false",
        description:
          "Popover: when true, interaction outside is blocked and content is hidden from assistive tech.",
      },
      {
        name: "side",
        type: '"top" | "right" | "bottom" | "left"',
        default: '"bottom"',
        description: "PopoverContent: preferred side. Flips automatically when there is no room.",
      },
      {
        name: "align",
        type: '"start" | "center" | "end"',
        default: '"center"',
        description: "PopoverContent: alignment against the trigger.",
      },
      {
        name: "sideOffset",
        type: "number",
        default: "4",
        description: "PopoverContent: gap between the trigger and the panel, in pixels.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description: "PopoverTrigger / PopoverClose: merge behavior onto your own element.",
      },
    ],
    examples: [
      {
        name: "popover-sides",
        title: "Sides",
        description:
          "The preferred side is a hint: the panel flips when it would leave the viewport.",
        code: `<Popover>
  <PopoverTrigger asChild>
    <Button variant="outline">Top</Button>
  </PopoverTrigger>
  <PopoverContent side="top" className="w-auto px-3 py-2 text-sm">
    Opens on the top.
  </PopoverContent>
</Popover>`,
      },
      {
        name: "popover-close",
        title: "Closing from inside",
        description: "Wrap any element in PopoverClose to dismiss the panel when it is activated.",
        code: `<Popover>
  <PopoverTrigger asChild>
    <Button>Invite teammate</Button>
  </PopoverTrigger>
  <PopoverContent align="start" className="w-80">
    <form className="grid gap-3">
      <Label htmlFor="invite">Email</Label>
      <Input id="invite" type="email" />
      <div className="flex justify-end gap-2">
        <PopoverClose asChild>
          <Button variant="ghost" size="sm">Cancel</Button>
        </PopoverClose>
        <PopoverClose asChild>
          <Button size="sm" type="submit">Send invite</Button>
        </PopoverClose>
      </div>
    </form>
  </PopoverContent>
</Popover>`,
      },
    ],
  },
  {
    category: "overlays",
    item: uiItem({
      name: "dialog",
      title: "Dialog",
      description:
        "A modal window over a dimmed page, with a focus trap, scroll lock, and Escape to close. Built on Radix Dialog.",
      dependencies: ["@radix-ui/react-dialog", ...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "Dialog: controlled and uncontrolled open state.",
      },
      {
        name: "modal",
        type: "boolean",
        default: "true",
        description: "Dialog: set false to leave the rest of the page interactive.",
      },
      {
        name: "showCloseButton",
        type: "boolean",
        default: "true",
        description: "DialogContent: render the built-in close button in the top corner.",
      },
      {
        name: "onEscapeKeyDown / onPointerDownOutside / onInteractOutside",
        type: "(event) => void",
        description: "DialogContent: call event.preventDefault() to keep the dialog open.",
      },
      {
        name: "onOpenAutoFocus / onCloseAutoFocus",
        type: "(event: Event) => void",
        description: "DialogContent: override where focus lands when the dialog opens or closes.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description: "DialogTrigger / DialogClose: merge behavior onto your own element.",
      },
    ],
    examples: [
      {
        name: "dialog-scroll",
        title: "Scrolling content",
        description:
          "The panel never grows past the viewport; content scrolls inside it. Cap the height further with a max-h class.",
        code: `<Dialog>
  <DialogTrigger asChild>
    <Button variant="outline">Read the terms</Button>
  </DialogTrigger>
  <DialogContent className="max-h-[min(32rem,calc(100dvh-2rem))] sm:max-w-md">
    <DialogHeader>
      <DialogTitle>How the registry works</DialogTitle>
      <DialogDescription>Long content scrolls inside the panel.</DialogDescription>
    </DialogHeader>
    <div className="grid gap-3 text-muted-foreground text-sm">{paragraphs}</div>
    <DialogFooter>
      <DialogClose asChild>
        <Button>Got it</Button>
      </DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>`,
      },
      {
        name: "dialog-no-close",
        title: "Without the close button",
        description:
          "Hide the corner button when the footer already offers a way out. Escape and overlay clicks still close it.",
        code: `<Dialog>
  <DialogTrigger asChild>
    <Button>Share link</Button>
  </DialogTrigger>
  <DialogContent showCloseButton={false}>
    <DialogHeader>
      <DialogTitle>Share this page</DialogTitle>
      <DialogDescription>Anyone with the link can view it.</DialogDescription>
    </DialogHeader>
    <Input defaultValue="https://evaui.dev/components/dialog" readOnly />
    <DialogFooter className="sm:justify-start">
      <DialogClose asChild>
        <Button variant="secondary">Done</Button>
      </DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>`,
      },
    ],
  },
];
