"use client";

import { Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Command as CommandPrimitive } from "cmdk";
import * as React from "react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export type CommandProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive>;

/**
 * A filterable list of commands, built on cmdk. Compose it from
 * `CommandInput`, `CommandList`, `CommandGroup` and `CommandItem`.
 *
 * Focus stays in the input while Arrow keys, Home/End and Ctrl+N/P move the
 * highlighted item (exposed through `aria-activedescendant`); Enter runs it.
 * Items are fuzzy-filtered and ranked against the query: pass
 * `shouldFilter={false}` to filter them yourself, e.g. for server results.
 */
const Command = React.forwardRef<React.ComponentRef<typeof CommandPrimitive>, CommandProps>(
  ({ className, ...props }, ref) => (
    <CommandPrimitive
      ref={ref}
      data-slot="command"
      className={cn(
        "flex h-full w-full flex-col overflow-hidden rounded-md bg-popover text-popover-foreground",
        className
      )}
      {...props}
    />
  )
);
Command.displayName = "Command";

export interface CommandDialogProps
  extends CommandProps,
    Pick<
      React.ComponentPropsWithoutRef<typeof Dialog>,
      "open" | "defaultOpen" | "onOpenChange" | "modal"
    > {
  /** Accessible name of the dialog. Visually hidden. */
  title?: string;
  /** Accessible description of the dialog. Visually hidden. */
  description?: string;
  /** Class names for the dialog panel; `className` styles the command menu inside it. */
  contentClassName?: string;
}

/**
 * A command palette: `Command` inside a modal `Dialog`.
 *
 * Takes the dialog state props (`open`, `onOpenChange`, ...) and forwards
 * everything else to `Command`. The panel is anchored near the top of the
 * viewport so it does not jump while results change, traps focus, and closes
 * on Escape or an outside click. It is named by `title` and `description`,
 * which are rendered visually hidden.
 */
const CommandDialog = React.forwardRef<
  React.ComponentRef<typeof CommandPrimitive>,
  CommandDialogProps
>(
  (
    {
      open,
      defaultOpen,
      onOpenChange,
      modal,
      title = "Command palette",
      description = "Search for a command to run.",
      contentClassName,
      className,
      children,
      ...props
    },
    ref
  ) => (
    <Dialog open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} modal={modal}>
      <DialogContent
        data-slot="command-dialog"
        showCloseButton={false}
        className={cn(
          "top-[15dvh] flex max-h-[calc(85dvh-1rem)] translate-y-0 flex-col gap-0 overflow-hidden p-0",
          contentClassName
        )}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription className="sr-only">{description}</DialogDescription>
        <Command
          ref={ref}
          label={title}
          className={cn(
            "rounded-none **:data-[slot=command-input-wrapper]:h-12 **:data-[slot=command-item]:py-2",
            className
          )}
          {...props}
        >
          {children}
        </Command>
      </DialogContent>
    </Dialog>
  )
);
CommandDialog.displayName = "CommandDialog";

export type CommandInputProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive.Input>;

/**
 * The search field. It keeps focus while the list is navigated, and its
 * bottom border takes the ring color as the visible focus indicator.
 * Control the query with `value` and `onValueChange`.
 */
const CommandInput = React.forwardRef<
  React.ComponentRef<typeof CommandPrimitive.Input>,
  CommandInputProps
>(({ className, ...props }, ref) => (
  <div
    data-slot="command-input-wrapper"
    className="flex h-10 shrink-0 items-center gap-2 border-b px-3 transition-colors has-[input:focus-visible]:border-ring"
  >
    <HugeiconsIcon
      icon={Search01Icon}
      strokeWidth={2}
      aria-hidden="true"
      className="size-4 shrink-0 text-muted-foreground"
    />
    <CommandPrimitive.Input
      ref={ref}
      data-slot="command-input"
      className={cn(
        "flex h-full w-full min-w-0 bg-transparent text-base outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className
      )}
      {...props}
    />
  </div>
));
CommandInput.displayName = "CommandInput";

export type CommandListProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive.List>;

/** The scrollable listbox that holds groups, items and the empty state. */
const CommandList = React.forwardRef<
  React.ComponentRef<typeof CommandPrimitive.List>,
  CommandListProps
>(({ className, ...props }, ref) => (
  <CommandPrimitive.List
    ref={ref}
    data-slot="command-list"
    className={cn(
      "max-h-[300px] scroll-py-1 overflow-y-auto overflow-x-hidden outline-none",
      className
    )}
    {...props}
  />
));
CommandList.displayName = "CommandList";

export type CommandEmptyProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive.Empty>;

/** Shown automatically when no item matches the query. */
const CommandEmpty = React.forwardRef<
  React.ComponentRef<typeof CommandPrimitive.Empty>,
  CommandEmptyProps
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Empty
    ref={ref}
    data-slot="command-empty"
    className={cn("py-6 text-center text-muted-foreground text-sm", className)}
    {...props}
  />
));
CommandEmpty.displayName = "CommandEmpty";

export type CommandGroupProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive.Group>;

/** A labelled set of items. The group hides itself when none of them match. */
const CommandGroup = React.forwardRef<
  React.ComponentRef<typeof CommandPrimitive.Group>,
  CommandGroupProps
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Group
    ref={ref}
    data-slot="command-group"
    className={cn(
      "overflow-hidden p-1 text-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group-heading]]:text-xs",
      className
    )}
    {...props}
  />
));
CommandGroup.displayName = "CommandGroup";

export type CommandSeparatorProps = React.ComponentPropsWithoutRef<
  typeof CommandPrimitive.Separator
>;

/** A divider between groups. Hidden while a query is active. */
const CommandSeparator = React.forwardRef<
  React.ComponentRef<typeof CommandPrimitive.Separator>,
  CommandSeparatorProps
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Separator
    ref={ref}
    data-slot="command-separator"
    className={cn("-mx-1 h-px bg-border", className)}
    {...props}
  />
));
CommandSeparator.displayName = "CommandSeparator";

export type CommandItemProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive.Item>;

/**
 * One command. `onSelect` runs on click or Enter. Give it a stable `value`
 * when its text changes between renders, and `keywords` for extra search
 * terms that are not shown.
 */
const CommandItem = React.forwardRef<
  React.ComponentRef<typeof CommandPrimitive.Item>,
  CommandItemProps
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Item
    ref={ref}
    data-slot="command-item"
    className={cn(
      "relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden",
      "data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground",
      "data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50",
      "[&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0",
      className
    )}
    {...props}
  />
));
CommandItem.displayName = "CommandItem";

export type CommandShortcutProps = React.HTMLAttributes<HTMLSpanElement>;

/** A keyboard hint pushed to the end of an item. Display only: it binds no keys. */
const CommandShortcut = React.forwardRef<HTMLSpanElement, CommandShortcutProps>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      data-slot="command-shortcut"
      className={cn("ms-auto text-muted-foreground text-xs tracking-widest", className)}
      {...props}
    />
  )
);
CommandShortcut.displayName = "CommandShortcut";

export {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
};
