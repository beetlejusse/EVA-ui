"use client";

import { ArrowRight01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as MenubarPrimitive from "@radix-ui/react-menubar";
import * as React from "react";

import { cn } from "@/lib/utils";

const menuContentClasses =
  "z-50 max-h-(--radix-menubar-content-available-height) min-w-32 origin-(--radix-menubar-content-transform-origin) overflow-y-auto overflow-x-hidden rounded-md border bg-popover p-1 text-popover-foreground outline-hidden data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2";

const menuItemClasses =
  "relative flex cursor-default select-none items-center gap-2 rounded-sm py-1.5 text-sm outline-hidden focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0";

const menuIndicatorClasses =
  "pointer-events-none absolute start-2 flex size-3.5 items-center justify-center";

export type MenubarProps = React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Root>;

/**
 * A persistent row of menus, like the one at the top of a desktop app.
 *
 * Implements the WAI-ARIA menubar pattern: the bar is a single tab stop,
 * Left/Right move between menus (wrapping with `loop`), Down or Enter opens
 * one, and once a menu is open hovering or arrowing sideways switches to its
 * neighbor. Escape closes and returns focus to the bar. Reading direction
 * follows `dir` (or a Radix DirectionProvider).
 */
const Menubar = React.forwardRef<React.ComponentRef<typeof MenubarPrimitive.Root>, MenubarProps>(
  ({ className, ...props }, ref) => (
    <MenubarPrimitive.Root
      ref={ref}
      data-slot="menubar"
      className={cn(
        "flex h-9 items-center gap-1 rounded-md border bg-background p-1 shadow-xs",
        className
      )}
      {...props}
    />
  )
);
Menubar.displayName = "Menubar";

const MenubarMenu = MenubarPrimitive.Menu;

const MenubarPortal = MenubarPrimitive.Portal;

const MenubarGroup = MenubarPrimitive.Group;

const MenubarRadioGroup = MenubarPrimitive.RadioGroup;

const MenubarSub = MenubarPrimitive.Sub;

const MenubarTrigger = React.forwardRef<
  React.ComponentRef<typeof MenubarPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <MenubarPrimitive.Trigger
    ref={ref}
    data-slot="menubar-trigger"
    className={cn(
      "flex cursor-default select-none items-center rounded-sm px-2 py-1 font-medium text-sm outline-hidden",
      "focus:bg-accent focus:text-accent-foreground data-[state=open]:bg-accent data-[state=open]:text-accent-foreground",
      "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className
    )}
    {...props}
  />
));
MenubarTrigger.displayName = "MenubarTrigger";

export type MenubarContentProps = React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Content>;

/**
 * The panel of one menu in the bar. Rendered in a portal, aligned to the
 * start of its trigger, and flipped/shifted to stay inside the viewport; a
 * list taller than the space available scrolls.
 */
const MenubarContent = React.forwardRef<
  React.ComponentRef<typeof MenubarPrimitive.Content>,
  MenubarContentProps
>(({ className, align = "start", alignOffset = -4, sideOffset = 8, ...props }, ref) => (
  <MenubarPrimitive.Portal>
    <MenubarPrimitive.Content
      ref={ref}
      data-slot="menubar-content"
      align={align}
      alignOffset={alignOffset}
      sideOffset={sideOffset}
      className={cn(menuContentClasses, "min-w-48 shadow-md", className)}
      {...props}
    />
  </MenubarPrimitive.Portal>
));
MenubarContent.displayName = "MenubarContent";

export interface MenubarLabelProps
  extends React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Label> {
  /** Indent the label so it lines up with checkbox and radio items. */
  inset?: boolean;
}

const MenubarLabel = React.forwardRef<
  React.ComponentRef<typeof MenubarPrimitive.Label>,
  MenubarLabelProps
>(({ className, inset, ...props }, ref) => (
  <MenubarPrimitive.Label
    ref={ref}
    data-slot="menubar-label"
    data-inset={inset ? "" : undefined}
    className={cn("px-2 py-1.5 font-medium text-sm data-[inset]:ps-8", className)}
    {...props}
  />
));
MenubarLabel.displayName = "MenubarLabel";

export interface MenubarItemProps
  extends React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Item> {
  /** Indent the item so it lines up with checkbox and radio items. */
  inset?: boolean;
  /** Use `"destructive"` for actions that delete data or cannot be undone. */
  variant?: "default" | "destructive";
}

/**
 * An action in a menu. Activating it runs `onSelect` and closes the menu;
 * call `event.preventDefault()` in `onSelect` to keep the menu open.
 */
const MenubarItem = React.forwardRef<
  React.ComponentRef<typeof MenubarPrimitive.Item>,
  MenubarItemProps
>(({ className, inset, variant = "default", ...props }, ref) => (
  <MenubarPrimitive.Item
    ref={ref}
    data-slot="menubar-item"
    data-inset={inset ? "" : undefined}
    data-variant={variant}
    className={cn(
      menuItemClasses,
      "px-2 data-[inset]:ps-8",
      "data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 data-[variant=destructive]:focus:text-destructive dark:data-[variant=destructive]:focus:bg-destructive/20 data-[variant=destructive]:[&_svg:not([class*='text-'])]:text-destructive",
      className
    )}
    {...props}
  />
));
MenubarItem.displayName = "MenubarItem";

export type MenubarCheckboxItemProps = React.ComponentPropsWithoutRef<
  typeof MenubarPrimitive.CheckboxItem
>;

/**
 * An item that toggles an option on and off (`checked` / `onCheckedChange`),
 * announced as a `menuitemcheckbox`.
 */
const MenubarCheckboxItem = React.forwardRef<
  React.ComponentRef<typeof MenubarPrimitive.CheckboxItem>,
  MenubarCheckboxItemProps
>(({ className, children, ...props }, ref) => (
  <MenubarPrimitive.CheckboxItem
    ref={ref}
    data-slot="menubar-checkbox-item"
    className={cn(menuItemClasses, "ps-8 pe-2", className)}
    {...props}
  >
    <span className={menuIndicatorClasses}>
      <MenubarPrimitive.ItemIndicator>
        <HugeiconsIcon
          icon={Tick02Icon}
          strokeWidth={2}
          aria-hidden="true"
          className="size-4 text-current"
        />
      </MenubarPrimitive.ItemIndicator>
    </span>
    {children}
  </MenubarPrimitive.CheckboxItem>
));
MenubarCheckboxItem.displayName = "MenubarCheckboxItem";

export type MenubarRadioItemProps = React.ComponentPropsWithoutRef<
  typeof MenubarPrimitive.RadioItem
>;

/**
 * One choice in a `MenubarRadioGroup`, which owns the selected `value`.
 * Announced as a `menuitemradio`.
 */
const MenubarRadioItem = React.forwardRef<
  React.ComponentRef<typeof MenubarPrimitive.RadioItem>,
  MenubarRadioItemProps
>(({ className, children, ...props }, ref) => (
  <MenubarPrimitive.RadioItem
    ref={ref}
    data-slot="menubar-radio-item"
    className={cn(menuItemClasses, "ps-8 pe-2", className)}
    {...props}
  >
    <span className={menuIndicatorClasses}>
      <MenubarPrimitive.ItemIndicator>
        <span className="block size-2 rounded-full bg-current" />
      </MenubarPrimitive.ItemIndicator>
    </span>
    {children}
  </MenubarPrimitive.RadioItem>
));
MenubarRadioItem.displayName = "MenubarRadioItem";

const MenubarSeparator = React.forwardRef<
  React.ComponentRef<typeof MenubarPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <MenubarPrimitive.Separator
    ref={ref}
    data-slot="menubar-separator"
    className={cn("-mx-1 my-1 h-px bg-border", className)}
    {...props}
  />
));
MenubarSeparator.displayName = "MenubarSeparator";

/**
 * A keyboard shortcut hint, pushed to the end of its item. Visual only:
 * binding the shortcut is up to the app.
 */
const MenubarShortcut = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      data-slot="menubar-shortcut"
      className={cn("ms-auto text-muted-foreground text-xs tracking-widest", className)}
      {...props}
    />
  )
);
MenubarShortcut.displayName = "MenubarShortcut";

export interface MenubarSubTriggerProps
  extends React.ComponentPropsWithoutRef<typeof MenubarPrimitive.SubTrigger> {
  /** Indent the item so it lines up with checkbox and radio items. */
  inset?: boolean;
}

/**
 * The item that opens a sub-menu, on hover or with the arrow key pointing
 * toward it. The chevron flips in right-to-left layouts.
 */
const MenubarSubTrigger = React.forwardRef<
  React.ComponentRef<typeof MenubarPrimitive.SubTrigger>,
  MenubarSubTriggerProps
>(({ className, inset, children, ...props }, ref) => (
  <MenubarPrimitive.SubTrigger
    ref={ref}
    data-slot="menubar-sub-trigger"
    data-inset={inset ? "" : undefined}
    className={cn(
      menuItemClasses,
      "px-2 data-[inset]:ps-8 data-[state=open]:bg-accent data-[state=open]:text-accent-foreground",
      className
    )}
    {...props}
  >
    {children}
    <HugeiconsIcon
      icon={ArrowRight01Icon}
      strokeWidth={2}
      aria-hidden="true"
      className="ms-auto rtl:rotate-180"
    />
  </MenubarPrimitive.SubTrigger>
));
MenubarSubTrigger.displayName = "MenubarSubTrigger";

export type MenubarSubContentProps = React.ComponentPropsWithoutRef<
  typeof MenubarPrimitive.SubContent
>;

/**
 * The panel of a sub-menu. Rendered in its own portal, so a scrolling parent
 * menu never clips it, and it scrolls itself when the list is too tall.
 */
const MenubarSubContent = React.forwardRef<
  React.ComponentRef<typeof MenubarPrimitive.SubContent>,
  MenubarSubContentProps
>(({ className, ...props }, ref) => (
  <MenubarPrimitive.Portal>
    <MenubarPrimitive.SubContent
      ref={ref}
      data-slot="menubar-sub-content"
      className={cn(menuContentClasses, "shadow-lg", className)}
      {...props}
    />
  </MenubarPrimitive.Portal>
));
MenubarSubContent.displayName = "MenubarSubContent";

export {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarPortal,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
};
