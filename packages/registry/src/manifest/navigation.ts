import { HUGEICONS_DEPS, type RegistryEntry, uiItem } from "./define";

/**
 * Navigation and disclosure: tabs, breadcrumb, pagination, navigation menu,
 * and stepper, followed by the accordion, collapsible, resizable panels, and
 * scroll area they are usually composed with.
 */
export const navigationEntries: RegistryEntry[] = [
  {
    category: "navigation",
    item: uiItem({
      name: "tabs",
      title: "Tabs",
      description:
        "Panels shown one at a time, switched by a segmented or underlined list of tabs. Built on Radix Tabs, with vertical orientation, RTL support, and a list that scrolls instead of overflowing.",
      dependencies: ["@radix-ui/react-tabs", "class-variance-authority"],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "value / defaultValue / onValueChange",
        type: "string / string / (value: string) => void",
        description: "Tabs: controlled and uncontrolled selection.",
      },
      {
        name: "orientation",
        type: '"horizontal" | "vertical"',
        default: '"horizontal"',
        description:
          "Tabs: vertical puts the list beside the panels and switches the arrow keys to Up and Down.",
      },
      {
        name: "activationMode",
        type: '"automatic" | "manual"',
        default: '"automatic"',
        description:
          "Tabs: automatic selects a tab when it receives focus; manual waits for Enter or Space.",
      },
      {
        name: "dir",
        type: '"ltr" | "rtl"',
        description: "Tabs: reading direction. Inherited from the document when omitted.",
      },
      {
        name: "variant",
        type: '"default" | "line"',
        default: '"default"',
        description: "TabsList: a segmented pill list, or an underlined list drawn on a baseline.",
      },
      {
        name: "loop",
        type: "boolean",
        default: "true",
        description: "TabsList: arrow keys wrap from the last tab to the first.",
      },
      {
        name: "value",
        type: "string",
        required: true,
        description: "TabsTrigger / TabsContent: the id that links a tab to its panel.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "TabsTrigger: dims the tab and skips it during keyboard navigation.",
      },
      {
        name: "forceMount",
        type: "true",
        description:
          "TabsContent: keep the panel mounted while inactive, e.g. to preserve form state.",
      },
    ],
    examples: [
      {
        name: "tabs-line",
        title: "Line variant",
        description:
          "An underlined list with icons, a count, and a disabled tab. The list spans the full width and scrolls sideways when the tabs do not fit.",
        code: `<Tabs defaultValue="overview">
  <TabsList variant="line" aria-label="Project">
    <TabsTrigger value="overview">
      <HomeIcon /> Overview
    </TabsTrigger>
    <TabsTrigger value="members">
      <UsersIcon /> Members <Badge variant="secondary">8</Badge>
    </TabsTrigger>
    <TabsTrigger value="billing" disabled>
      <CreditCardIcon /> Billing
    </TabsTrigger>
  </TabsList>
  <TabsContent value="overview">Three deployments shipped this week.</TabsContent>
  <TabsContent value="members">Eight people have access.</TabsContent>
  <TabsContent value="billing">Billing is managed by the workspace owner.</TabsContent>
</Tabs>`,
      },
      {
        name: "tabs-vertical",
        title: "Vertical",
        description:
          "Set the orientation on Tabs; the list, the triggers, and the arrow keys follow.",
        code: `<Tabs defaultValue="profile" orientation="vertical">
  <TabsList variant="line" aria-label="Settings">
    <TabsTrigger value="profile">Profile</TabsTrigger>
    <TabsTrigger value="security">Security</TabsTrigger>
    <TabsTrigger value="notifications">Notifications</TabsTrigger>
  </TabsList>
  <TabsContent value="profile">Your name and avatar.</TabsContent>
  <TabsContent value="security">Two-factor authentication is on.</TabsContent>
  <TabsContent value="notifications">Email and weekly digest.</TabsContent>
</Tabs>`,
      },
    ],
  },
  {
    category: "navigation",
    item: uiItem({
      name: "breadcrumb",
      title: "Breadcrumb",
      description:
        "A trail of links showing where the current page sits in the hierarchy. Pure markup that works in server components, with router-link support through asChild and a separator that flips in RTL.",
      dependencies: ["@radix-ui/react-slot", ...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "aria-label",
        type: "string",
        default: '"Breadcrumb"',
        description: "Breadcrumb: the name of the nav landmark. Override it to translate.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description:
          "BreadcrumbLink: merge the link styles onto the child element, e.g. a router link.",
      },
      {
        name: "href",
        type: "string",
        description: "BreadcrumbLink: the ancestor page the crumb points to.",
      },
      {
        name: "children",
        type: "React.ReactNode",
        default: "chevron icon",
        description: "BreadcrumbSeparator: a custom divider glyph. Hidden from assistive tech.",
      },
      {
        name: "...props",
        type: "React.ComponentPropsWithoutRef<element>",
        description:
          "Every part forwards native attributes to its element: nav, ol, li, a, or span.",
      },
    ],
    examples: [
      {
        name: "breadcrumb-separator",
        title: "Custom separator",
        description: "Pass any glyph or icon as the children of BreadcrumbSeparator.",
        code: `<Breadcrumb>
  <BreadcrumbList>
    <BreadcrumbItem>
      <BreadcrumbLink href="/evaui">evaui</BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbSeparator>/</BreadcrumbSeparator>
    <BreadcrumbItem>
      <BreadcrumbLink href="/evaui/registry">registry</BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbSeparator>/</BreadcrumbSeparator>
    <BreadcrumbItem>
      <BreadcrumbPage>breadcrumb.tsx</BreadcrumbPage>
    </BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>`,
      },
      {
        name: "breadcrumb-ellipsis",
        title: "Collapsed crumbs",
        description:
          "Fold the middle of a deep trail into BreadcrumbEllipsis and reveal it from a popover or menu. Its hidden text names the trigger.",
        code: `<Breadcrumb>
  <BreadcrumbList>
    <BreadcrumbItem>
      <BreadcrumbLink href="/">Home</BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem>
      <Popover>
        <PopoverTrigger>
          <BreadcrumbEllipsis className="size-6" />
        </PopoverTrigger>
        <PopoverContent align="start" className="w-48 p-1">
          <a href="/projects">Projects</a>
          <a href="/projects/docs-site">Docs site</a>
        </PopoverContent>
      </Popover>
    </BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem>
      <BreadcrumbPage>Production</BreadcrumbPage>
    </BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>`,
      },
      {
        name: "breadcrumb-router",
        title: "Router links and truncation",
        description:
          "Use asChild to hand the styles to your router link. Keep the list on one line and truncate the current page when titles are long.",
        code: `<Breadcrumb>
  <BreadcrumbList className="flex-nowrap">
    <BreadcrumbItem className="shrink-0">
      <BreadcrumbLink asChild>
        <Link href="/docs">Docs</Link>
      </BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem>
      <BreadcrumbPage className="truncate">
        Publishing your own registry with a custom namespace
      </BreadcrumbPage>
    </BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>`,
      },
    ],
  },
  {
    category: "navigation",
    item: uiItem({
      name: "pagination",
      title: "Pagination",
      description:
        "Previous, next, and numbered page links styled as buttons, plus a pure getPaginationRange helper that computes the windowed page list. Hook-free markup that works in server components.",
      dependencies: [...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils", "@evaui/button"],
    }),
    props: [
      {
        name: "aria-label",
        type: "string",
        default: '"Pagination"',
        description:
          "Pagination: the name of the nav landmark. Override it to translate, or to tell two paginations apart.",
      },
      {
        name: "isActive",
        type: "boolean",
        default: "false",
        description:
          'PaginationLink: marks the current page. Outlines the link and sets aria-current="page".',
      },
      {
        name: "size",
        type: '"default" | "sm" | "lg" | "icon"',
        default: '"icon"',
        description:
          "PaginationLink: button size preset. Previous and Next default to the wider default size.",
      },
      {
        name: "aria-disabled / tabIndex",
        type: "boolean / number",
        description:
          'PaginationLink: set aria-disabled="true" and tabIndex={-1} to disable a link, e.g. Previous on the first page.',
      },
      {
        name: "children",
        type: "React.ReactNode",
        default: '"Previous" / "Next"',
        description:
          "PaginationPrevious / PaginationNext: replaces the label, which is hidden on small screens. Translate aria-label with it.",
      },
      {
        name: "getPaginationRange(options)",
        type: '({ page, pageCount, siblingCount?, boundaryCount? }) => (number | "ellipsis")[]',
        description:
          "Returns the pages to render. siblingCount (default 1) is the number of pages on each side of the current one; boundaryCount (default 1) is the number always shown at each end.",
      },
    ],
    examples: [
      {
        name: "pagination-controlled",
        title: "Controlled, with a computed range",
        description:
          "getPaginationRange returns a list of constant length, so the controls stay put while the page changes. Previous and Next are disabled at the ends.",
        code: `const [page, setPage] = React.useState(1);
const range = getPaginationRange({ page, pageCount: 24 });

<Pagination>
  <PaginationContent>
    <PaginationItem>
      <PaginationPrevious
        href={"?page=" + (page - 1)}
        aria-disabled={page === 1 || undefined}
        tabIndex={page === 1 ? -1 : undefined}
        onClick={(event) => {
          event.preventDefault();
          setPage(page - 1);
        }}
      />
    </PaginationItem>
    {range.map((item, index) =>
      item === "ellipsis" ? (
        <PaginationItem key={index < range.length / 2 ? "start" : "end"}>
          <PaginationEllipsis />
        </PaginationItem>
      ) : (
        <PaginationItem key={item}>
          <PaginationLink
            href={"?page=" + item}
            isActive={item === page}
            onClick={(event) => {
              event.preventDefault();
              setPage(item);
            }}
          >
            {item}
          </PaginationLink>
        </PaginationItem>
      )
    )}
    <PaginationItem>
      <PaginationNext href={"?page=" + (page + 1)} />
    </PaginationItem>
  </PaginationContent>
</Pagination>`,
      },
      {
        name: "pagination-simple",
        title: "Previous and next only",
        description: "Custom labels through children, with the position announced politely.",
        code: `<Pagination aria-label="Changelog pages">
  <PaginationContent className="w-full justify-between">
    <PaginationItem>
      <PaginationPrevious href="?page=1" aria-label="Go to newer entries">
        Newer
      </PaginationPrevious>
    </PaginationItem>
    <PaginationItem aria-live="polite">Page 2 of 5</PaginationItem>
    <PaginationItem>
      <PaginationNext href="?page=3" aria-label="Go to older entries">
        Older
      </PaginationNext>
    </PaginationItem>
  </PaginationContent>
</Pagination>`,
      },
    ],
  },
  {
    category: "navigation",
    item: uiItem({
      name: "navigation-menu",
      title: "Navigation Menu",
      description:
        "A site navigation bar whose items open panels of links, in one animated shared viewport or under each trigger. Built on Radix Navigation Menu, with full keyboard support and RTL.",
      dependencies: [
        "@radix-ui/react-navigation-menu",
        "class-variance-authority",
        ...HUGEICONS_DEPS,
      ],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "viewport",
        type: "boolean",
        default: "true",
        description:
          "NavigationMenu: render panels in one shared viewport that resizes between them. Set false to anchor each panel under its own trigger.",
      },
      {
        name: "value / defaultValue / onValueChange",
        type: "string / string / (value: string) => void",
        description: "NavigationMenu: the open item, controlled or uncontrolled.",
      },
      {
        name: "activationMode",
        type: '"automatic" | "manual"',
        default: '"automatic"',
        description:
          "NavigationMenu: automatic opens on hover and focus; manual opens on click only.",
      },
      {
        name: "delayDuration / skipDelayDuration",
        type: "number / number",
        default: "200 / 300",
        description:
          "NavigationMenu: milliseconds before a hovered trigger opens, and the window in which moving to another trigger skips that delay.",
      },
      {
        name: "aria-label",
        type: "string",
        default: '"Main"',
        description: "NavigationMenu: the name of the nav landmark.",
      },
      {
        name: "value",
        type: "string",
        description: "NavigationMenuItem: id of the item, needed only when controlling the menu.",
      },
      {
        name: "active",
        type: "boolean",
        default: "false",
        description:
          'NavigationMenuLink: marks the link for the current page (aria-current="page" and data-active).',
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description: "NavigationMenuLink: merge the behavior onto your own anchor or router link.",
      },
      {
        name: "onSelect",
        type: "(event: Event) => void",
        description:
          "NavigationMenuLink: called when the link is chosen. Call event.preventDefault() to keep the menu open.",
      },
      {
        name: "navigationMenuTriggerStyle()",
        type: "() => string",
        description:
          "The classes of a top-level trigger. Apply them to a NavigationMenuLink so plain links match the triggers.",
      },
    ],
    examples: [
      {
        name: "navigation-menu-no-viewport",
        title: "Without the shared viewport",
        description:
          "With viewport={false} each panel is a popover positioned under its own trigger.",
        code: `<NavigationMenu viewport={false}>
  <NavigationMenuList>
    <NavigationMenuItem>
      <NavigationMenuTrigger>Docs</NavigationMenuTrigger>
      <NavigationMenuContent>
        <ul className="grid w-44 gap-1">
          <li>
            <NavigationMenuLink asChild>
              <a href="/docs">Introduction</a>
            </NavigationMenuLink>
          </li>
          <li>
            <NavigationMenuLink asChild>
              <a href="/docs/installation">Installation</a>
            </NavigationMenuLink>
          </li>
        </ul>
      </NavigationMenuContent>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>`,
      },
      {
        name: "navigation-menu-indicator",
        title: "Indicator and active link",
        description:
          "NavigationMenuIndicator adds an arrow that follows the open trigger. A plain link takes navigationMenuTriggerStyle() and the active prop for the current page.",
        code: `<NavigationMenu>
  <NavigationMenuList>
    <NavigationMenuItem>
      <NavigationMenuLink asChild active className={navigationMenuTriggerStyle()}>
        <a href="/">Overview</a>
      </NavigationMenuLink>
    </NavigationMenuItem>
    <NavigationMenuItem>
      <NavigationMenuTrigger>Products</NavigationMenuTrigger>
      <NavigationMenuContent>
        <ul className="grid w-80 gap-1">
          <li>
            <NavigationMenuLink asChild>
              <a href="/components">Components</a>
            </NavigationMenuLink>
          </li>
        </ul>
      </NavigationMenuContent>
    </NavigationMenuItem>
    <NavigationMenuIndicator />
  </NavigationMenuList>
</NavigationMenu>`,
      },
    ],
  },
  {
    category: "navigation",
    item: uiItem({
      name: "stepper",
      title: "Stepper",
      description:
        "Composable progress through numbered steps, horizontal or vertical, for checkouts, onboarding, and multi-step forms. Hand-rolled with no extra dependency: an ordered list with aria-current, roving arrow-key focus, and RTL support.",
      dependencies: ["@radix-ui/react-slot", ...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "value / defaultValue / onValueChange",
        type: "number / number / (value: number) => void",
        default: "defaultValue: 1",
        description:
          "Stepper: the active step, counted from 1, controlled or uncontrolled. A value past the last step marks every step completed.",
      },
      {
        name: "orientation",
        type: '"horizontal" | "vertical"',
        default: '"horizontal"',
        description:
          "Stepper: layout direction, and whether Left/Right or Up/Down move between triggers.",
      },
      {
        name: "step",
        type: "number",
        required: true,
        description:
          "StepperItem / StepperContent: the step number the item stands for, or the panel belongs to.",
      },
      {
        name: "completed",
        type: "boolean",
        description:
          "StepperItem: force the completed state on or off. By default steps before the active one are completed.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "StepperItem: the trigger cannot be focused or selected.",
      },
      {
        name: "loading",
        type: "boolean",
        default: "false",
        description: "StepperItem: show a spinner in the indicator while this is the active step.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description:
          "StepperTrigger: merge the behavior onto the child element, e.g. a router link for a step with its own URL.",
      },
      {
        name: "onClick",
        type: "(event: React.MouseEvent<HTMLButtonElement>) => void",
        description:
          "StepperTrigger: call event.preventDefault() to veto the step change, e.g. while the current step is invalid.",
      },
      {
        name: "children",
        type: "React.ReactNode",
        default: "the step number",
        description:
          "StepperIndicator: replaces the number, e.g. with an icon. The completed tick and the loading spinner still take over.",
      },
      {
        name: "forceMount",
        type: "boolean",
        default: "false",
        description:
          "StepperContent: keep the panel mounted and hidden while its step is inactive, to preserve uncontrolled form state.",
      },
    ],
    examples: [
      {
        name: "stepper-vertical",
        title: "Vertical with descriptions",
        description:
          "Wrap the title and description in a span so they stack beside the indicator. The separator runs from each indicator down to the next.",
        code: `<Stepper defaultValue={2} orientation="vertical">
  <StepperList aria-label="Onboarding">
    <StepperItem step={1}>
      <StepperTrigger>
        <StepperIndicator />
        <span className="flex flex-col">
          <StepperTitle>Create your account</StepperTitle>
          <StepperDescription>Signed up as ada@evaui.dev.</StepperDescription>
        </span>
      </StepperTrigger>
      <StepperSeparator />
    </StepperItem>
    <StepperItem step={2}>
      <StepperTrigger>
        <StepperIndicator />
        <span className="flex flex-col">
          <StepperTitle>Set up the workspace</StepperTitle>
          <StepperDescription>Name it and choose a region.</StepperDescription>
        </span>
      </StepperTrigger>
    </StepperItem>
  </StepperList>
</Stepper>`,
      },
      {
        name: "stepper-form",
        title: "Multi-step form",
        description:
          "Controlled, with Back and Next buttons. Next is the submit button, so native validation gates each step; steps that have not been reached are disabled, and the last step shows a spinner while it submits.",
        code: `const [step, setStep] = React.useState(1);
const [submitting, setSubmitting] = React.useState(false);

<Stepper value={step} onValueChange={setStep}>
  <StepperList aria-label="Create a workspace">
    {steps.map((item) => (
      <StepperItem
        key={item.step}
        step={item.step}
        disabled={item.step > furthest || submitting}
        loading={submitting}
      >
        <StepperTrigger>
          <StepperIndicator />
          <StepperTitle>{item.title}</StepperTitle>
        </StepperTrigger>
        {item.step < steps.length ? <StepperSeparator /> : null}
      </StepperItem>
    ))}
  </StepperList>

  <form onSubmit={handleSubmit}>
    <StepperContent step={1}>{/* account fields */}</StepperContent>
    <StepperContent step={2}>{/* workspace fields */}</StepperContent>
    <StepperContent step={3}>{/* summary */}</StepperContent>
    <Button variant="outline" disabled={step === 1} onClick={() => setStep(step - 1)}>
      Back
    </Button>
    <Button type="submit">{step === steps.length ? "Create workspace" : "Next"}</Button>
  </form>
</Stepper>`,
      },
    ],
  },
  {
    category: "data display",
    item: uiItem({
      name: "accordion",
      title: "Accordion",
      description:
        "A stack of headings that each reveal a section of content, one at a time or several at once, with animated height. Built on Radix Accordion.",
      dependencies: ["@radix-ui/react-accordion", ...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "type",
        type: '"single" | "multiple"',
        required: true,
        description:
          "Accordion: single keeps one item open at a time; multiple lets any number stay open.",
      },
      {
        name: "value / defaultValue / onValueChange",
        type: "string | string[] / string | string[] / (value) => void",
        description:
          "Accordion: the open item (a string for single) or items (an array for multiple), controlled or uncontrolled.",
      },
      {
        name: "collapsible",
        type: "boolean",
        default: "false",
        description: "Accordion: with type single, lets the open item be closed again.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Accordion / AccordionItem: prevents opening and closing.",
      },
      {
        name: "dir",
        type: '"ltr" | "rtl"',
        description: "Accordion: reading direction. Inherited from the document when omitted.",
      },
      {
        name: "value",
        type: "string",
        required: true,
        description: "AccordionItem: a unique id for the item.",
      },
      {
        name: "className",
        type: "string",
        description:
          "AccordionContent: styles the inner padding box, so the height animation stays smooth.",
      },
    ],
    examples: [
      {
        name: "accordion-multiple",
        title: "Multiple open items",
        description:
          'With type="multiple" the value is an array and items open and close independently.',
        code: `<Accordion type="multiple" defaultValue={["status", "author"]}>
  <AccordionItem value="status">
    <AccordionTrigger>Status</AccordionTrigger>
    <AccordionContent>Open, in review, merged, closed.</AccordionContent>
  </AccordionItem>
  <AccordionItem value="author">
    <AccordionTrigger>Author</AccordionTrigger>
    <AccordionContent>Ada Lovelace, Grace Hopper.</AccordionContent>
  </AccordionItem>
  <AccordionItem value="label">
    <AccordionTrigger>Label</AccordionTrigger>
    <AccordionContent>bug, accessibility, documentation.</AccordionContent>
  </AccordionItem>
</Accordion>`,
      },
      {
        name: "accordion-card",
        title: "In a card, with icons",
        description:
          "Border and background on the root, horizontal padding on each item. The last item is disabled.",
        code: `<Accordion type="single" collapsible className="rounded-lg border bg-card">
  <AccordionItem value="security" className="px-4">
    <AccordionTrigger className="hover:no-underline">
      <span className="flex items-center gap-3">
        <LockIcon /> Sign-in and security
      </span>
    </AccordionTrigger>
    <AccordionContent className="ps-7 text-muted-foreground">
      Two-factor authentication is on.
    </AccordionContent>
  </AccordionItem>
  <AccordionItem value="billing" disabled className="px-4">
    <AccordionTrigger className="hover:no-underline">Billing (owners only)</AccordionTrigger>
    <AccordionContent>Billing is managed by the workspace owner.</AccordionContent>
  </AccordionItem>
</Accordion>`,
      },
    ],
  },
  {
    category: "data display",
    item: uiItem({
      name: "collapsible",
      title: "Collapsible",
      description:
        "A single section that expands and collapses with animated height. Unstyled apart from the animation, built on Radix Collapsible.",
      dependencies: ["@radix-ui/react-collapsible"],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "Collapsible: controlled and uncontrolled open state.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Collapsible: locks the current state and disables the trigger.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description: "CollapsibleTrigger: merge the toggle behavior onto your own button.",
      },
      {
        name: "forceMount",
        type: "true",
        description:
          "CollapsibleContent: keep the content mounted while closed, e.g. for search engines or custom animation.",
      },
    ],
    examples: [
      {
        name: "collapsible-controlled",
        title: "Controlled",
        description:
          "Drive the label from the open state. The trigger exposes data-state, which the chevron uses to rotate.",
        code: `const [open, setOpen] = React.useState(false);

<Collapsible open={open} onOpenChange={setOpen}>
  <CollapsibleTrigger asChild>
    <Button variant="outline" size="sm" className="group">
      {open ? "Hide details" : "Show details"}
      <ChevronDownIcon className="transition-transform group-data-[state=open]:rotate-180" />
    </Button>
  </CollapsibleTrigger>
  <CollapsibleContent>
    <dl className="border-t p-4 text-sm">...</dl>
  </CollapsibleContent>
</Collapsible>`,
      },
      {
        name: "collapsible-tree",
        title: "File tree",
        description: "Collapsibles nest: each folder is its own collapsible inside a list item.",
        code: `function TreeItem({ node }) {
  if (!node.children) return <li>{node.name}</li>;
  return (
    <li>
      <Collapsible>
        <CollapsibleTrigger className="group flex w-full items-center gap-2">
          <ChevronRightIcon className="transition-transform group-data-[state=open]:rotate-90" />
          {node.name}
        </CollapsibleTrigger>
        <CollapsibleContent>
          <ul className="ms-4 border-s ps-1">
            {node.children.map((child) => (
              <TreeItem key={child.name} node={child} />
            ))}
          </ul>
        </CollapsibleContent>
      </Collapsible>
    </li>
  );
}`,
      },
    ],
  },
  {
    category: "layout",
    item: uiItem({
      name: "resizable",
      title: "Resizable",
      description:
        "Panel groups with draggable, keyboard-accessible handles, horizontal, vertical, or nested. Built on react-resizable-panels v4.",
      dependencies: ["react-resizable-panels", ...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "orientation",
        type: '"horizontal" | "vertical"',
        default: '"horizontal"',
        description:
          "ResizablePanelGroup: lay the panels out in a row or a column. The group always fills its parent, so size the parent.",
      },
      {
        name: "defaultLayout / onLayoutChanged",
        type: "{ [panelId: string]: number } / (layout, meta) => void",
        description:
          "ResizablePanelGroup: restore and save panel sizes (percentages by panel id), e.g. with the useDefaultLayout hook from react-resizable-panels.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "ResizablePanelGroup / ResizablePanel / ResizableHandle: turns resizing off.",
      },
      {
        name: "defaultSize / minSize / maxSize",
        type: "number | string",
        description:
          'ResizablePanel: sizes. A number is pixels; a string is a percentage unless it carries a unit ("30%", "240px", "20rem").',
      },
      {
        name: "collapsible / collapsedSize",
        type: "boolean / number | string",
        default: 'false / "0%"',
        description:
          "ResizablePanel: let the panel snap shut when dragged below its minSize, and the size it keeps when collapsed.",
      },
      {
        name: "id",
        type: "string | number",
        description:
          "ResizablePanel: a stable id, required to persist layouts or when panels render conditionally.",
      },
      {
        name: "panelRef / groupRef",
        type: "React.Ref<PanelImperativeHandle> / React.Ref<GroupImperativeHandle>",
        description:
          "Imperative APIs: collapse(), expand(), resize(), and getSize() on a panel; getLayout() and setLayout() on a group.",
      },
      {
        name: "withHandle",
        type: "boolean",
        default: "false",
        description: "ResizableHandle: show a visible grip in the middle of the handle.",
      },
      {
        name: "aria-label",
        type: "string",
        default: '"Resize panels"',
        description: "ResizableHandle: the accessible name of the separator.",
      },
    ],
    examples: [
      {
        name: "resizable-vertical",
        title: "Vertical",
        description:
          'Set orientation="vertical" to stack panels. The wrapper provides the height the group fills.',
        code: `<div className="h-64 max-w-sm">
  <ResizablePanelGroup orientation="vertical" className="rounded-lg border">
    <ResizablePanel defaultSize="30%" minSize="20%">
      <div className="flex h-full items-center justify-center p-4">Header</div>
    </ResizablePanel>
    <ResizableHandle aria-label="Resize header" />
    <ResizablePanel defaultSize="70%" minSize="30%">
      <div className="flex h-full items-center justify-center p-4">Content</div>
    </ResizablePanel>
  </ResizablePanelGroup>
</div>`,
      },
      {
        name: "resizable-nested",
        title: "Nested groups",
        description:
          "Put a vertical group inside a panel of a horizontal one. The file tree is collapsible: drag it past its minimum, or press Enter on its handle.",
        code: `<div className="h-72 max-w-xl">
  <ResizablePanelGroup className="rounded-lg border">
    <ResizablePanel defaultSize="28%" minSize="15%" collapsible>
      Files
    </ResizablePanel>
    <ResizableHandle withHandle aria-label="Resize file tree" />
    <ResizablePanel defaultSize="72%" minSize="40%">
      <ResizablePanelGroup orientation="vertical">
        <ResizablePanel defaultSize="65%" minSize="25%">Editor</ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize terminal" />
        <ResizablePanel defaultSize="35%" minSize="20%">Terminal</ResizablePanel>
      </ResizablePanelGroup>
    </ResizablePanel>
  </ResizablePanelGroup>
</div>`,
      },
    ],
  },
  {
    category: "layout",
    item: uiItem({
      name: "scroll-area",
      title: "Scroll Area",
      description:
        "A scrollable region with custom scrollbars drawn over native scrolling, vertical, horizontal, or both. Built on Radix Scroll Area.",
      dependencies: ["@radix-ui/react-scroll-area"],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "type",
        type: '"hover" | "scroll" | "auto" | "always"',
        default: '"hover"',
        description:
          "ScrollArea: when the scrollbars show: on hover, while scrolling, whenever content overflows, or always.",
      },
      {
        name: "scrollHideDelay",
        type: "number",
        default: "600",
        description:
          "ScrollArea: milliseconds before the scrollbars hide again, for the hover and scroll types.",
      },
      {
        name: "dir",
        type: '"ltr" | "rtl"',
        description:
          "ScrollArea: reading direction. In RTL the vertical scrollbar moves to the left.",
      },
      {
        name: "viewportProps",
        type: "React.ComponentPropsWithRef<typeof ScrollAreaPrimitive.Viewport>",
        description:
          'ScrollArea: props for the scrolling element: ref, onScroll, and tabIndex={0} with role="region" and aria-label to make text-only content scrollable from the keyboard in every browser.',
      },
      {
        name: "orientation",
        type: '"vertical" | "horizontal"',
        default: '"vertical"',
        description:
          "ScrollBar: the axis the scrollbar controls. ScrollArea renders the vertical one itself.",
      },
      {
        name: "forceMount",
        type: "true",
        description: "ScrollBar: keep the scrollbar mounted even when it is hidden.",
      },
    ],
    examples: [
      {
        name: "scroll-area-horizontal",
        title: "Horizontal",
        description:
          "Give the content a max-content width and add a horizontal ScrollBar as a child.",
        code: `<ScrollArea
  className="max-w-md rounded-lg border"
  viewportProps={{ tabIndex: 0, role: "region", "aria-label": "Community themes" }}
>
  <ul className="flex w-max gap-4 p-4">
    {themes.map((theme) => (
      <li key={theme.name} className="w-36 shrink-0">
        <div className="aspect-[4/3] rounded-md border bg-muted" />
        <p className="pt-2 text-sm">{theme.name}</p>
      </li>
    ))}
  </ul>
  <ScrollBar orientation="horizontal" />
</ScrollArea>`,
      },
      {
        name: "scroll-area-both",
        title: "Both axes, always visible",
        description:
          'A log that scrolls both ways. type="always" keeps the scrollbars on screen; the corner fills the gap where they meet.',
        code: `<ScrollArea type="always" className="h-44 max-w-md rounded-lg border bg-muted/40">
  <pre className="p-4 pe-6 pb-6 font-mono text-xs">{log.join("\\n")}</pre>
  <ScrollBar orientation="horizontal" />
</ScrollArea>`,
      },
    ],
  },
];
