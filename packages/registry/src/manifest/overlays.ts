import { HUGEICONS_DEPS, type RegistryEntry, uiItem } from "./define";

/**
 * Everything that floats above the page: confirmations, edge panels, hints,
 * previews, and the three menu components.
 */
export const overlayEntries: RegistryEntry[] = [
  {
    category: "overlays",
    item: uiItem({
      name: "alert-dialog",
      title: "Alert Dialog",
      description:
        "A modal that interrupts for a confirmation and cannot be dismissed by clicking outside. Built on Radix Alert Dialog, with actions styled by Button.",
      dependencies: ["@radix-ui/react-alert-dialog"],
      registryDependencies: ["@evaui/button", "@evaui/utils"],
    }),
    props: [
      {
        name: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "AlertDialog: controlled and uncontrolled open state.",
      },
      {
        name: "variant",
        type: '"default" | "destructive" | "outline" | "secondary" | "ghost" | "link"',
        default: '"default"',
        description:
          'AlertDialogAction: button style of the confirming action. Use "destructive" when it cannot be undone.',
      },
      {
        name: "variant",
        type: '"default" | "destructive" | "outline" | "secondary" | "ghost" | "link"',
        default: '"outline"',
        description: "AlertDialogCancel: button style of the dismissing action.",
      },
      {
        name: "onClick",
        type: "(event: React.MouseEvent<HTMLButtonElement>) => void",
        description:
          "AlertDialogAction / AlertDialogCancel: both close the dialog after the handler runs. Call event.preventDefault() to keep it open, e.g. while a request is pending.",
      },
      {
        name: "onEscapeKeyDown",
        type: "(event: KeyboardEvent) => void",
        description:
          "AlertDialogContent: call event.preventDefault() to stop Escape from cancelling.",
      },
      {
        name: "onOpenAutoFocus / onCloseAutoFocus",
        type: "(event: Event) => void",
        description:
          "AlertDialogContent: override where focus lands. By default it opens on AlertDialogCancel and returns to the trigger; without an AlertDialogTrigger, restore focus yourself in onCloseAutoFocus.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description:
          "AlertDialogTrigger / AlertDialogAction / AlertDialogCancel: merge behavior onto your own element.",
      },
    ],
    examples: [
      {
        name: "alert-dialog-destructive",
        title: "Destructive confirmation",
        description:
          "One prop turns the confirming button red. Focus still opens on Cancel, so a reflexive Enter never deletes anything.",
        code: `<AlertDialog>
  <AlertDialogTrigger asChild>
    <Button variant="destructive">Delete project</Button>
  </AlertDialogTrigger>
  <AlertDialogContent className="sm:max-w-md">
    <AlertDialogHeader>
      <AlertDialogTitle>Delete the evaui-docs project?</AlertDialogTitle>
      <AlertDialogDescription>
        This permanently deletes the project, its 3 environments, and 42
        deployments. This action cannot be undone.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction variant="destructive">Delete project</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>`,
      },
      {
        name: "alert-dialog-async",
        title: "Waiting for an async action",
        description:
          "Control the open state and call event.preventDefault() in the action, then close the dialog once the request settles. Escape and Cancel are ignored while it is pending.",
        code: `const [open, setOpen] = React.useState(false);
const [pending, setPending] = React.useState(false);

async function handleConfirm(event: React.MouseEvent<HTMLButtonElement>) {
  event.preventDefault(); // keep the dialog open
  if (pending) return;
  setPending(true);
  await removeMember();
  setPending(false);
  setOpen(false);
}

<AlertDialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
  <AlertDialogTrigger asChild>
    <Button variant="outline">Remove member</Button>
  </AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Remove Grace Hopper from the team?</AlertDialogTitle>
      <AlertDialogDescription>
        She loses access to every project in this workspace immediately.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel disabled={pending}>Keep member</AlertDialogCancel>
      <AlertDialogAction
        variant="destructive"
        aria-disabled={pending}
        onClick={handleConfirm}
      >
        {pending ? "Removing…" : "Remove member"}
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>`,
      },
    ],
  },
  {
    category: "overlays",
    item: uiItem({
      name: "sheet",
      title: "Sheet",
      description:
        "A panel that slides in from any screen edge, for settings, filters, and detail views. A modal dialog underneath, built on Radix Dialog, that fades instead of sliding under reduced motion.",
      dependencies: ["@radix-ui/react-dialog", ...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "Sheet: controlled and uncontrolled open state.",
      },
      {
        name: "modal",
        type: "boolean",
        default: "true",
        description: "Sheet: set false to leave the rest of the page interactive.",
      },
      {
        name: "side",
        type: '"top" | "right" | "bottom" | "left"',
        default: '"right"',
        description:
          "SheetContent: the screen edge the panel is attached to and slides in from. Side panels are three quarters of a small screen wide, capped at sm:max-w-sm; top and bottom panels are at most 85dvh tall.",
      },
      {
        name: "showCloseButton",
        type: "boolean",
        default: "true",
        description: "SheetContent: render the built-in close button in the top corner.",
      },
      {
        name: "onEscapeKeyDown / onPointerDownOutside / onInteractOutside",
        type: "(event) => void",
        description: "SheetContent: call event.preventDefault() to keep the sheet open.",
      },
      {
        name: "onOpenAutoFocus / onCloseAutoFocus",
        type: "(event: Event) => void",
        description: "SheetContent: override where focus lands when the sheet opens or closes.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description: "SheetTrigger / SheetClose: merge behavior onto your own element.",
      },
    ],
    examples: [
      {
        name: "sheet-sides",
        title: "Sides",
        description:
          "Attach the panel to any edge. Top and bottom sheets size to their content and stop at 85% of the viewport height.",
        code: `<Sheet>
  <SheetTrigger asChild>
    <Button variant="outline">Bottom</Button>
  </SheetTrigger>
  <SheetContent side="bottom">
    <SheetHeader>
      <SheetTitle>Share feedback</SheetTitle>
      <SheetDescription>
        This panel is attached to the bottom edge of the screen.
      </SheetDescription>
    </SheetHeader>
    <SheetFooter>
      <SheetClose asChild>
        <Button variant="outline">Close</Button>
      </SheetClose>
    </SheetFooter>
  </SheetContent>
</Sheet>`,
      },
      {
        name: "sheet-scroll",
        title: "Scrolling body",
        description:
          "Long content scrolls inside the panel. Give the body flex-1 and overflow-y-auto to keep the header and footer pinned while it scrolls.",
        code: `<Sheet>
  <SheetTrigger asChild>
    <Button variant="outline">View activity</Button>
  </SheetTrigger>
  <SheetContent className="gap-0">
    <SheetHeader>
      <SheetTitle>Activity</SheetTitle>
      <SheetDescription>What happened in this project over the last week.</SheetDescription>
    </SheetHeader>
    <ul className="flex-1 divide-y overflow-y-auto border-y">
      {activity.map((event) => (
        <li key={event.id} className="px-4 py-3 text-sm">
          {event.who} {event.what} <a href={event.href}>{event.target}</a>
        </li>
      ))}
    </ul>
    <SheetFooter>
      <SheetClose asChild>
        <Button>Mark all as read</Button>
      </SheetClose>
    </SheetFooter>
  </SheetContent>
</Sheet>`,
      },
    ],
  },
  {
    category: "overlays",
    item: uiItem({
      name: "drawer",
      title: "Drawer",
      description:
        "A touch-draggable panel that opens from any edge and can be flicked away, with snap points and background scaling. Built on Vaul.",
      dependencies: ["vaul"],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "Drawer: controlled and uncontrolled open state.",
      },
      {
        name: "direction",
        type: '"top" | "right" | "bottom" | "left"',
        default: '"bottom"',
        description:
          "Drawer: the edge the panel opens from and is dragged toward to dismiss. DrawerContent positions, sizes, and rounds itself to match.",
      },
      {
        name: "dismissible",
        type: "boolean",
        default: "true",
        description:
          "Drawer: when false, dragging, Escape, and overlay clicks no longer close it. Pair it with a controlled open state.",
      },
      {
        name: "modal",
        type: "boolean",
        default: "true",
        description: "Drawer: set false to drop the overlay and leave the page behind interactive.",
      },
      {
        name: "snapPoints / activeSnapPoint / setActiveSnapPoint",
        type: "(number | string)[] / number | string | null / (snapPoint) => void",
        description:
          "Drawer: resting positions as fractions of the screen (0 to 1) or pixel strings, and the controlled current one.",
      },
      {
        name: "handleOnly",
        type: "boolean",
        default: "false",
        description:
          "Drawer: only allow dragging from a Vaul Drawer.Handle. The built-in handle bar is decorative, so render Drawer.Handle from vaul inside the content when you set this.",
      },
      {
        name: "shouldScaleBackground",
        type: "boolean",
        default: "false",
        description:
          "Drawer: scale the page down behind the drawer. Requires an element with the data-vaul-drawer-wrapper attribute around your app.",
      },
      {
        name: "closeThreshold",
        type: "number",
        default: "0.25",
        description: "Drawer: fraction of its size the drawer must be dragged before it closes.",
      },
      {
        name: "repositionInputs",
        type: "boolean",
        default: "true",
        description:
          "Drawer: move the drawer above the on-screen keyboard when an input inside it is focused.",
      },
      {
        name: "onDrag / onRelease / onAnimationEnd",
        type: "(event, percentageDragged) => void / (event, open) => void / (open) => void",
        description: "Drawer: gesture and animation lifecycle callbacks.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description: "DrawerTrigger / DrawerClose: merge behavior onto your own element.",
      },
    ],
    examples: [
      {
        name: "drawer-directions",
        title: "Directions",
        description:
          "Set direction on Drawer and the content follows: bottom and top drawers get a handle bar and cap at 80% of the viewport height, side drawers cap at sm:max-w-sm.",
        code: `<Drawer direction="right">
  <DrawerTrigger asChild>
    <Button variant="outline">Right</Button>
  </DrawerTrigger>
  <DrawerContent>
    <DrawerHeader>
      <DrawerTitle>Filters</DrawerTitle>
      <DrawerDescription>
        Drag this panel toward the right edge to dismiss it.
      </DrawerDescription>
    </DrawerHeader>
    <DrawerFooter>
      <DrawerClose asChild>
        <Button variant="outline">Close</Button>
      </DrawerClose>
    </DrawerFooter>
  </DrawerContent>
</Drawer>`,
      },
      {
        name: "drawer-scroll",
        title: "Scrolling content",
        description:
          "Put long content in a child with overflow-y-auto. Dragging takes over only when that child is scrolled to the top; any wrapper between it and DrawerContent needs flex, flex-col, and min-h-0.",
        code: `const [region, setRegion] = React.useState("Frankfurt, Germany");

<Drawer>
  <DrawerTrigger asChild>
    <Button variant="outline">Region: {region}</Button>
  </DrawerTrigger>
  <DrawerContent>
    <div className="mx-auto flex min-h-0 w-full max-w-sm flex-col">
      <DrawerHeader>
        <DrawerTitle>Deploy region</DrawerTitle>
        <DrawerDescription>
          Where your functions run. Pick the one closest to your users.
        </DrawerDescription>
      </DrawerHeader>
      <div className="grid gap-1 overflow-y-auto px-4 pt-1 pb-4">
        {regions.map((name) => (
          <DrawerClose asChild key={name}>
            <Button
              variant="ghost"
              className="justify-between font-normal"
              aria-pressed={name === region}
              onClick={() => setRegion(name)}
            >
              {name}
              {name === region ? <CheckIcon /> : null}
            </Button>
          </DrawerClose>
        ))}
      </div>
    </div>
  </DrawerContent>
</Drawer>`,
      },
    ],
  },
  {
    category: "overlays",
    item: uiItem({
      name: "tooltip",
      title: "Tooltip",
      description:
        "A short hint shown when a control is hovered or focused. Works with no provider setup, sits on an inverted surface with an arrow, and is built on Radix Tooltip.",
      dependencies: ["@radix-ui/react-tooltip"],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "Tooltip: controlled and uncontrolled open state.",
      },
      {
        name: "delayDuration",
        type: "number",
        default: "200",
        description:
          "Tooltip / TooltipProvider: milliseconds the pointer must rest on the trigger before the hint opens. Keyboard focus opens it immediately. A value on Tooltip overrides the provider.",
      },
      {
        name: "skipDelayDuration",
        type: "number",
        default: "300",
        description:
          "TooltipProvider: after a tooltip closes, how long the next one inside the same provider still opens without a delay.",
      },
      {
        name: "disableHoverableContent",
        type: "boolean",
        default: "false",
        description:
          "Tooltip / TooltipProvider: close as soon as the pointer leaves the trigger instead of letting it travel onto the hint.",
      },
      {
        name: "side",
        type: '"top" | "right" | "bottom" | "left"',
        default: '"top"',
        description: "TooltipContent: preferred side. Flips automatically when there is no room.",
      },
      {
        name: "align",
        type: '"start" | "center" | "end"',
        default: '"center"',
        description: "TooltipContent: alignment against the trigger.",
      },
      {
        name: "sideOffset",
        type: "number",
        default: "4",
        description: "TooltipContent: gap between the trigger and the tip of the arrow, in pixels.",
      },
      {
        name: "showArrow",
        type: "boolean",
        default: "true",
        description: "TooltipContent: render the small arrow that points at the trigger.",
      },
      {
        name: "collisionPadding",
        type: "number | Partial<Record<Side, number>>",
        default: "0",
        description:
          "TooltipContent: distance to keep from the viewport edges when flipping and shifting.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description:
          "TooltipTrigger: merge behavior onto your own element, which must be focusable.",
      },
    ],
    examples: [
      {
        name: "tooltip-sides",
        title: "Sides",
        description:
          "The preferred side is a hint: the tooltip flips when it would leave the viewport.",
        code: `<Tooltip>
  <TooltipTrigger asChild>
    <Button variant="outline">Right</Button>
  </TooltipTrigger>
  <TooltipContent side="right">Opens on the right</TooltipContent>
</Tooltip>`,
      },
      {
        name: "tooltip-provider",
        title: "Shared delay",
        description:
          "Wrap a toolbar in TooltipProvider so its tooltips share one delay: the first waits, and moving to a neighbor shows the next hint instantly. Each icon button keeps its own aria-label.",
        code: `<TooltipProvider delayDuration={500} skipDelayDuration={400}>
  <div role="group" aria-label="Text formatting" className="flex gap-1 rounded-md border p-1">
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon" className="size-8" aria-label="Bold">
          <BoldIcon />
        </Button>
      </TooltipTrigger>
      <TooltipContent className="flex items-center gap-2">
        Bold
        <kbd className="rounded-sm bg-background/20 px-1 font-sans text-[0.625rem]">Ctrl B</kbd>
      </TooltipContent>
    </Tooltip>
    {/* Italic, Underline… */}
  </div>
</TooltipProvider>`,
      },
      {
        name: "tooltip-disabled",
        title: "On a disabled control",
        description:
          "A disabled button cannot be hovered or focused, so its tooltip would never open. Use aria-disabled and ignore the click instead, which keeps the explanation reachable from the keyboard.",
        code: `<Tooltip>
  <TooltipTrigger asChild>
    <Button
      aria-disabled="true"
      className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
      onClick={(event) => event.preventDefault()}
    >
      Publish
    </Button>
  </TooltipTrigger>
  <TooltipContent>Only maintainers can publish a release.</TooltipContent>
</Tooltip>`,
      },
    ],
  },
  {
    category: "overlays",
    item: uiItem({
      name: "hover-card",
      title: "Hover Card",
      description:
        "A preview card that floats beside a link while the pointer rests on it. A sighted-pointer convenience built on Radix Hover Card, so the link itself must lead to the same content.",
      dependencies: ["@radix-ui/react-hover-card"],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "HoverCard: controlled and uncontrolled open state.",
      },
      {
        name: "openDelay",
        type: "number",
        default: "700",
        description:
          "HoverCard: milliseconds the pointer must rest on the trigger before the card opens.",
      },
      {
        name: "closeDelay",
        type: "number",
        default: "300",
        description:
          "HoverCard: milliseconds before the card closes after the pointer leaves the trigger and the card.",
      },
      {
        name: "href",
        type: "string",
        description:
          "HoverCardTrigger: renders an <a>, so give it a real destination. Touch and screen reader users never see the card.",
      },
      {
        name: "side",
        type: '"top" | "right" | "bottom" | "left"',
        default: '"bottom"',
        description: "HoverCardContent: preferred side. Flips automatically when there is no room.",
      },
      {
        name: "align",
        type: '"start" | "center" | "end"',
        default: '"center"',
        description: "HoverCardContent: alignment against the trigger.",
      },
      {
        name: "sideOffset",
        type: "number",
        default: "4",
        description: "HoverCardContent: gap between the trigger and the card, in pixels.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description: "HoverCardTrigger: merge behavior onto your own link component.",
      },
    ],
    examples: [
      {
        name: "hover-card-inline",
        title: "Inside running text",
        description:
          "The trigger is an ordinary inline link. Align the card to the start of it so it does not jump as the line wraps.",
        code: `<p className="text-muted-foreground text-sm">
  Every overlay follows the same rules for focus and dismissal, described in the{" "}
  <HoverCard>
    <HoverCardTrigger href="/docs/accessibility" className="font-medium text-foreground underline underline-offset-4">
      accessibility guide
    </HoverCardTrigger>
    <HoverCardContent side="top" align="start" className="w-72">
      <p className="font-semibold text-foreground text-sm">Accessibility guide</p>
      <p className="text-muted-foreground text-sm">
        Keyboard support, focus management, and screen reader behavior for every component.
      </p>
    </HoverCardContent>
  </HoverCard>
  , which is worth reading before you customize them.
</p>`,
      },
      {
        name: "hover-card-delay",
        title: "Custom delays",
        description:
          "Shorten openDelay and closeDelay for dense interfaces where previews should feel immediate.",
        code: `<HoverCard openDelay={150} closeDelay={100}>
  <HoverCardTrigger href="/evaui/registry" className="font-medium underline underline-offset-4">
    evaui/registry
  </HoverCardTrigger>
  <HoverCardContent align="start" className="w-72">
    <p className="font-semibold text-sm">evaui/registry</p>
    <p className="text-muted-foreground text-sm">
      Component sources and the build pipeline that serves them as static JSON.
    </p>
  </HoverCardContent>
</HoverCard>`,
      },
    ],
  },
  {
    category: "overlays",
    item: uiItem({
      name: "dropdown-menu",
      title: "Dropdown Menu",
      description:
        "A menu of actions that opens from a button, with groups, checkbox and radio items, shortcuts, nested sub-menus, and a destructive variant. Keyboard-navigable, RTL-aware, and built on Radix Dropdown Menu.",
      dependencies: ["@radix-ui/react-dropdown-menu", ...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "DropdownMenu: controlled and uncontrolled open state.",
      },
      {
        name: "modal",
        type: "boolean",
        default: "true",
        description:
          "DropdownMenu: when true, the page behind is inert while the menu is open. Set false when an item opens a dialog.",
      },
      {
        name: "dir",
        type: '"ltr" | "rtl"',
        description:
          "DropdownMenu: reading direction. Mirrors padding, indicators, sub-menu side, and arrow-key behavior.",
      },
      {
        name: "side / align / sideOffset",
        type: '"top" | "right" | "bottom" | "left" / "start" | "center" | "end" / number',
        default: '"bottom" / "center" / 4',
        description:
          "DropdownMenuContent: placement against the trigger. Flips and shifts to stay in the viewport, and scrolls when taller than the space available.",
      },
      {
        name: "onCloseAutoFocus",
        type: "(event: Event) => void",
        description:
          "DropdownMenuContent: call event.preventDefault() to stop focus from returning to the trigger, e.g. when the selected item opened a dialog.",
      },
      {
        name: "inset",
        type: "boolean",
        default: "false",
        description:
          "DropdownMenuItem / DropdownMenuLabel / DropdownMenuSubTrigger: indent the text so it lines up with checkbox and radio items.",
      },
      {
        name: "variant",
        type: '"default" | "destructive"',
        default: '"default"',
        description: "DropdownMenuItem: use destructive for actions that delete data.",
      },
      {
        name: "onSelect",
        type: "(event: Event) => void",
        description:
          "DropdownMenuItem: runs when the item is activated by click or keyboard. Call event.preventDefault() to keep the menu open.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description:
          "DropdownMenuItem / DropdownMenuCheckboxItem / DropdownMenuRadioItem / DropdownMenuSubTrigger: dim the item and skip it during keyboard navigation.",
      },
      {
        name: "checked / onCheckedChange",
        type: 'boolean | "indeterminate" / (checked: boolean) => void',
        description: "DropdownMenuCheckboxItem: controlled checked state.",
      },
      {
        name: "value / onValueChange",
        type: "string / (value: string) => void",
        description:
          "DropdownMenuRadioGroup: the selected value. Each DropdownMenuRadioItem takes its own value.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description:
          "DropdownMenuTrigger / DropdownMenuItem: merge behavior onto your own element, e.g. a Button or a link.",
      },
    ],
    examples: [
      {
        name: "dropdown-menu-options",
        title: "Checkbox and radio items",
        description:
          "Checkbox items toggle independently; a radio group holds one value. Use inset on plain items so their text lines up with the checkable ones.",
        code: `const [showStatusBar, setShowStatusBar] = React.useState(true);
const [density, setDensity] = React.useState("comfortable");

<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="outline">View options</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent className="w-52">
    <DropdownMenuLabel>Panels</DropdownMenuLabel>
    <DropdownMenuCheckboxItem checked={showStatusBar} onCheckedChange={setShowStatusBar}>
      Status bar
    </DropdownMenuCheckboxItem>
    <DropdownMenuCheckboxItem checked disabled>
      Activity log
    </DropdownMenuCheckboxItem>
    <DropdownMenuSeparator />
    <DropdownMenuLabel>Density</DropdownMenuLabel>
    <DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
      <DropdownMenuRadioItem value="compact">Compact</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="comfortable">Comfortable</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="spacious">Spacious</DropdownMenuRadioItem>
    </DropdownMenuRadioGroup>
    <DropdownMenuSeparator />
    <DropdownMenuItem inset>Reset to defaults</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`,
      },
      {
        name: "dropdown-menu-actions",
        title: "Row actions with a confirmation",
        description:
          "An icon-only trigger with an accessible name, and a destructive item that opens an Alert Dialog. Render the dialog outside the menu, make the menu non-modal, and hand focus over explicitly: the menu must not pull it back, and the dialog has no trigger of its own to return to.",
        code: `const [confirmOpen, setConfirmOpen] = React.useState(false);
const triggerRef = React.useRef<HTMLButtonElement>(null);

<DropdownMenu modal={false}>
  <DropdownMenuTrigger asChild>
    <Button ref={triggerRef} variant="ghost" size="icon" aria-label="Actions for Q3-roadmap.pdf">
      <MoreHorizontalIcon />
    </Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent
    align="end"
    className="w-44"
    onCloseAutoFocus={(event) => {
      if (confirmOpen) event.preventDefault();
    }}
  >
    <DropdownMenuItem>Rename</DropdownMenuItem>
    <DropdownMenuItem>Duplicate</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem variant="destructive" onSelect={() => setConfirmOpen(true)}>
      <TrashIcon />
      Delete…
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>

<AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
  <AlertDialogContent
    onCloseAutoFocus={(event) => {
      event.preventDefault();
      triggerRef.current?.focus();
    }}
  >
    <AlertDialogHeader>
      <AlertDialogTitle>Delete Q3-roadmap.pdf?</AlertDialogTitle>
      <AlertDialogDescription>
        You can restore it from the trash for 30 days.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction variant="destructive" onClick={deleteFile}>
        Delete file
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>`,
      },
      {
        name: "dropdown-menu-rtl",
        title: "Right-to-left",
        description:
          "Pass dir to the menu (or wrap the app in a Radix DirectionProvider). Padding and indicators mirror, sub-menus open to the left, and the chevron flips.",
        code: `<div dir="rtl" lang="ar">
  <DropdownMenu dir="rtl">
    <DropdownMenuTrigger asChild>
      <Button variant="outline">الحساب</Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" lang="ar" className="w-52">
      <DropdownMenuLabel>حسابي</DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuItem>
        الملف الشخصي
        <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuSub>
        <DropdownMenuSubTrigger>دعوة مستخدمين</DropdownMenuSubTrigger>
        <DropdownMenuSubContent lang="ar">
          <DropdownMenuItem>البريد الإلكتروني</DropdownMenuItem>
          <DropdownMenuItem>رسالة</DropdownMenuItem>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive">تسجيل الخروج</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</div>`,
      },
    ],
  },
  {
    category: "overlays",
    item: uiItem({
      name: "context-menu",
      title: "Context Menu",
      description:
        "A menu that opens at the pointer on right-click, long-press, or the context-menu key, with the same items, sub-menus, and variants as Dropdown Menu. Built on Radix Context Menu.",
      dependencies: ["@radix-ui/react-context-menu", ...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "ContextMenu: called when the menu opens or closes.",
      },
      {
        name: "modal",
        type: "boolean",
        default: "true",
        description: "ContextMenu: when true, the page behind is inert while the menu is open.",
      },
      {
        name: "dir",
        type: '"ltr" | "rtl"',
        description:
          "ContextMenu: reading direction. Mirrors padding, indicators, sub-menu side, and arrow-key behavior.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description:
          "ContextMenuTrigger: when true, right-clicking the area shows the native browser menu instead.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description:
          "ContextMenuTrigger: merge behavior onto your own element instead of rendering a <span>. Use a focusable element so the menu can be opened from the keyboard.",
      },
      {
        name: "inset",
        type: "boolean",
        default: "false",
        description:
          "ContextMenuItem / ContextMenuLabel / ContextMenuSubTrigger: indent the text so it lines up with checkbox and radio items.",
      },
      {
        name: "variant",
        type: '"default" | "destructive"',
        default: '"default"',
        description: "ContextMenuItem: use destructive for actions that delete data.",
      },
      {
        name: "onSelect",
        type: "(event: Event) => void",
        description:
          "ContextMenuItem: runs when the item is activated by click or keyboard. Call event.preventDefault() to keep the menu open.",
      },
      {
        name: "checked / onCheckedChange",
        type: 'boolean | "indeterminate" / (checked: boolean) => void',
        description: "ContextMenuCheckboxItem: controlled checked state.",
      },
      {
        name: "value / onValueChange",
        type: "string / (value: string) => void",
        description:
          "ContextMenuRadioGroup: the selected value. Each ContextMenuRadioItem takes its own value.",
      },
    ],
    examples: [
      {
        name: "context-menu-options",
        title: "Checkbox and radio items",
        description:
          "Toggle options and pick one of several from the menu. The label and the plain item use inset to line up with them.",
        code: `const [showGrid, setShowGrid] = React.useState(true);
const [zoom, setZoom] = React.useState("100");

<ContextMenu>
  <ContextMenuTrigger tabIndex={0} className="flex h-36 w-full items-center justify-center rounded-lg border border-dashed text-sm">
    Canvas at {zoom}%
  </ContextMenuTrigger>
  <ContextMenuContent className="w-52">
    <ContextMenuCheckboxItem checked={showGrid} onCheckedChange={setShowGrid}>
      Show grid
      <ContextMenuShortcut>⌘G</ContextMenuShortcut>
    </ContextMenuCheckboxItem>
    <ContextMenuSeparator />
    <ContextMenuLabel inset>Zoom</ContextMenuLabel>
    <ContextMenuRadioGroup value={zoom} onValueChange={setZoom}>
      <ContextMenuRadioItem value="50">50%</ContextMenuRadioItem>
      <ContextMenuRadioItem value="100">100%</ContextMenuRadioItem>
      <ContextMenuRadioItem value="200">200%</ContextMenuRadioItem>
    </ContextMenuRadioGroup>
    <ContextMenuSeparator />
    <ContextMenuItem inset onSelect={() => setZoom("100")}>
      Reset zoom
    </ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>`,
      },
      {
        name: "context-menu-list",
        title: "On list rows",
        description:
          "Use asChild to make each row the trigger. Because the rows are buttons, the menu also opens with Shift + F10, and data-[state=open] keeps the active row highlighted while its menu is up.",
        code: `<ul className="grid gap-1 rounded-lg border p-1">
  {files.map((file) => (
    <li key={file.name}>
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left text-sm hover:bg-accent/60 data-[state=open]:bg-accent"
            onClick={() => open(file)}
          >
            <FileIcon />
            <span className="flex-1 truncate">{file.name}</span>
            <span className="text-muted-foreground text-xs">{file.size}</span>
          </button>
        </ContextMenuTrigger>
        <ContextMenuContent className="w-48">
          <ContextMenuItem onSelect={() => open(file)}>Open</ContextMenuItem>
          <ContextMenuItem onSelect={() => rename(file)}>Rename</ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem variant="destructive" onSelect={() => trash(file)}>
            <TrashIcon />
            Move to trash
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </li>
  ))}
</ul>`,
      },
    ],
  },
  {
    category: "navigation",
    item: uiItem({
      name: "menubar",
      title: "Menubar",
      description:
        "A persistent row of menus like the one at the top of a desktop app, with full keyboard navigation between and inside menus. Built on Radix Menubar.",
      dependencies: ["@radix-ui/react-menubar", ...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "value / defaultValue / onValueChange",
        type: "string / string / (value: string) => void",
        description:
          "Menubar: which menu is open, by the value given to its MenubarMenu. An empty string means none.",
      },
      {
        name: "loop",
        type: "boolean",
        default: "false",
        description:
          "Menubar: wrap from the last trigger to the first when arrowing through the bar.",
      },
      {
        name: "dir",
        type: '"ltr" | "rtl"',
        description:
          "Menubar: reading direction. Mirrors padding, indicators, sub-menu side, and arrow-key behavior.",
      },
      {
        name: "value",
        type: "string",
        description:
          "MenubarMenu: identifies the menu when the bar is controlled. Generated when omitted.",
      },
      {
        name: "align / alignOffset / sideOffset",
        type: '"start" | "center" | "end" / number / number',
        default: '"start" / -4 / 8',
        description:
          "MenubarContent: placement against the trigger. Scrolls when taller than the space available.",
      },
      {
        name: "inset",
        type: "boolean",
        default: "false",
        description:
          "MenubarItem / MenubarLabel / MenubarSubTrigger: indent the text so it lines up with checkbox and radio items.",
      },
      {
        name: "variant",
        type: '"default" | "destructive"',
        default: '"default"',
        description: "MenubarItem: use destructive for actions that delete data.",
      },
      {
        name: "onSelect",
        type: "(event: Event) => void",
        description:
          "MenubarItem: runs when the item is activated by click or keyboard. Call event.preventDefault() to keep the menu open.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description:
          "MenubarTrigger / MenubarItem / MenubarCheckboxItem / MenubarRadioItem / MenubarSubTrigger: dim the part and skip it during keyboard navigation.",
      },
      {
        name: "checked / onCheckedChange",
        type: 'boolean | "indeterminate" / (checked: boolean) => void',
        description: "MenubarCheckboxItem: controlled checked state.",
      },
      {
        name: "value / onValueChange",
        type: "string / (value: string) => void",
        description:
          "MenubarRadioGroup: the selected value. Each MenubarRadioItem takes its own value.",
      },
    ],
    examples: [
      {
        name: "menubar-icons",
        title: "Icons and a destructive item",
        description:
          "Place an icon before the label; it is sized and muted automatically. The destructive variant colors the label and its icon.",
        code: `<Menubar>
  <MenubarMenu>
    <MenubarTrigger>Project</MenubarTrigger>
    <MenubarContent>
      <MenubarItem>
        <FileAddIcon />
        New file
      </MenubarItem>
      <MenubarItem>
        <DownloadIcon />
        Export as ZIP
      </MenubarItem>
      <MenubarSeparator />
      <MenubarItem variant="destructive">
        <TrashIcon />
        Delete project
      </MenubarItem>
    </MenubarContent>
  </MenubarMenu>
  <MenubarMenu>
    <MenubarTrigger>Share</MenubarTrigger>
    <MenubarContent>
      <MenubarItem>
        <LinkIcon />
        Copy link
      </MenubarItem>
      <MenubarSub>
        <MenubarSubTrigger>
          <ShareIcon />
          Send to
        </MenubarSubTrigger>
        <MenubarSubContent>
          <MenubarItem>Email</MenubarItem>
          <MenubarItem>Whole team</MenubarItem>
        </MenubarSubContent>
      </MenubarSub>
    </MenubarContent>
  </MenubarMenu>
</Menubar>`,
      },
      {
        name: "menubar-scroll",
        title: "Long menus",
        description:
          "A menu never grows past the space below its trigger; the list scrolls instead. Cap it lower with a max-h class that still respects the available height.",
        code: `const [font, setFont] = React.useState("Inter");

<Menubar>
  <MenubarMenu>
    <MenubarTrigger>Font</MenubarTrigger>
    <MenubarContent className="max-h-[min(16rem,var(--radix-menubar-content-available-height))]">
      <MenubarRadioGroup value={font} onValueChange={setFont}>
        {fonts.map((name) => (
          <MenubarRadioItem key={name} value={name}>
            {name}
          </MenubarRadioItem>
        ))}
      </MenubarRadioGroup>
    </MenubarContent>
  </MenubarMenu>
</Menubar>`,
      },
    ],
  },
];
