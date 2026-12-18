"use client";

import {
  BookOpen01Icon,
  Calendar03Icon,
  ComputerIcon,
  CreditCardIcon,
  File01Icon,
  Moon02Icon,
  Search01Icon,
  Settings01Icon,
  Sun03Icon,
  UserAdd01Icon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";

import type { DemoMap } from "./types";

function CommandDemo() {
  return (
    <Command label="Command menu" className="w-full max-w-md rounded-lg border shadow-md">
      <CommandInput placeholder="Type a command or search…" />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Suggestions">
          <CommandItem>
            <HugeiconsIcon icon={Calendar03Icon} strokeWidth={2} />
            Open calendar
          </CommandItem>
          <CommandItem>
            <HugeiconsIcon icon={BookOpen01Icon} strokeWidth={2} />
            Search the docs
          </CommandItem>
          <CommandItem>
            <HugeiconsIcon icon={UserAdd01Icon} strokeWidth={2} />
            Invite a teammate
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Settings">
          <CommandItem>
            <HugeiconsIcon icon={UserIcon} strokeWidth={2} />
            Profile
            <CommandShortcut>⌘P</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <HugeiconsIcon icon={CreditCardIcon} strokeWidth={2} />
            Billing
            <CommandShortcut>⌘B</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <HugeiconsIcon icon={Settings01Icon} strokeWidth={2} />
            Settings
            <CommandShortcut>⌘S</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

const pages = [
  { label: "Getting started", hint: "Docs" },
  { label: "Installation", hint: "Docs" },
  { label: "Theming", hint: "Docs" },
  { label: "Changelog", hint: "v0.1.0" },
];

const actions = [
  { label: "Invite a teammate", icon: UserAdd01Icon, shortcut: "⌘I" },
  { label: "Open billing", icon: CreditCardIcon, shortcut: "⌘B" },
  { label: "Open settings", icon: Settings01Icon, shortcut: "⌘," },
];

function CommandDialogDemo() {
  const [open, setOpen] = React.useState(false);
  const [lastRun, setLastRun] = React.useState<string | null>(null);

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const run = (command: string) => {
    setLastRun(command);
    setOpen(false);
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <Button
        variant="outline"
        className="w-64 justify-between font-normal text-muted-foreground"
        onClick={() => setOpen(true)}
      >
        <span className="flex items-center gap-2">
          <HugeiconsIcon icon={Search01Icon} strokeWidth={2} aria-hidden="true" />
          Search commands…
        </span>
        <kbd className="rounded-sm border bg-muted px-1.5 font-mono text-[0.7rem]">⌘K</kbd>
      </Button>
      <p className="text-muted-foreground text-sm" aria-live="polite">
        {lastRun ? `Ran “${lastRun}”.` : "Press ⌘K, or Ctrl+K on Windows and Linux."}
      </p>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Search pages and actions…" />
        <CommandList>
          <CommandEmpty>Nothing matches that search.</CommandEmpty>
          <CommandGroup heading="Pages">
            {pages.map((page) => (
              <CommandItem key={page.label} onSelect={() => run(page.label)}>
                <HugeiconsIcon icon={File01Icon} strokeWidth={2} />
                {page.label}
                <CommandShortcut className="tracking-normal">{page.hint}</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Actions">
            {actions.map((action) => (
              <CommandItem key={action.label} onSelect={() => run(action.label)}>
                <HugeiconsIcon icon={action.icon} strokeWidth={2} />
                {action.label}
                <CommandShortcut>{action.shortcut}</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </div>
  );
}

const themes = [
  { value: "light", label: "Light", icon: Sun03Icon, keywords: ["day", "bright", "white"] },
  { value: "dark", label: "Dark", icon: Moon02Icon, keywords: ["night", "black", "dim"] },
  { value: "system", label: "System", icon: ComputerIcon, keywords: ["auto", "os", "device"] },
];

function CommandFilteringDemo() {
  const [theme, setTheme] = React.useState("system");

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Command label="Appearance" className="rounded-lg border shadow-md">
        <CommandInput placeholder="Try “night”, “auto” or “contrast”…" />
        <CommandList>
          <CommandEmpty>No theme matches. Clear the search to see them all.</CommandEmpty>
          <CommandGroup heading="Theme">
            {themes.map((item) => (
              <CommandItem
                key={item.value}
                value={item.value}
                keywords={[item.label, ...item.keywords]}
                onSelect={setTheme}
              >
                <HugeiconsIcon icon={item.icon} strokeWidth={2} />
                {item.label}
                {theme === item.value ? <CommandShortcut>Active</CommandShortcut> : null}
              </CommandItem>
            ))}
            <CommandItem value="high-contrast" keywords={["High contrast", "a11y"]} disabled>
              <HugeiconsIcon icon={Settings01Icon} strokeWidth={2} />
              High contrast
              <CommandShortcut className="tracking-normal">Coming soon</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
      <p className="text-center text-muted-foreground text-sm" aria-live="polite">
        Theme preference: <span className="font-medium text-foreground">{theme}</span>
      </p>
    </div>
  );
}

const demos: DemoMap = {
  command: CommandDemo,
  "command-dialog": CommandDialogDemo,
  "command-filtering": CommandFilteringDemo,
};

export default demos;
