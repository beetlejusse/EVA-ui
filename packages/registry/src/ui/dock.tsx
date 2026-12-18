"use client";

import { Slot } from "@radix-ui/react-slot";
import * as React from "react";

import { cn } from "@/lib/utils";

interface DockContextValue {
  orientation: "horizontal" | "vertical";
  flip: boolean;
  /** The one item Tab stops at. Unknown until the page is interactive. */
  stop: string | undefined;
}

const DockContext = React.createContext<DockContextValue | null>(null);

function useDock(part: string) {
  const context = React.useContext(DockContext);
  if (!context) throw new Error(`${part} must be used inside Dock`);
  return context;
}

export interface DockProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Accessible name of the toolbar. */
  label?: string;
  /** Scale of an item right under the pointer. 1 turns the swelling off. */
  magnify?: number;
  /** How far from the pointer items still swell, in pixels. */
  range?: number;
  /** Lay the items out in a row or in a column. */
  orientation?: "horizontal" | "vertical";
  /**
   * Swell the other way: down, for a dock at the top of the page, or toward
   * the start, for a vertical dock at the end.
   */
  flip?: boolean;
}

/** How much an item swells at a distance from the pointer, from 0 to 1. */
function swell(distance: number, range: number) {
  if (Math.abs(distance) >= range) return 0;
  return 0.5 + 0.5 * Math.cos((Math.PI * distance) / range);
}

/**
 * How far a point at that distance is pushed away: the swell summed up from
 * the pointer. The spot under the pointer never moves, so nothing jitters.
 */
function push(distance: number, range: number) {
  const d = Math.max(-range, Math.min(range, distance));
  return d / 2 + (range / (2 * Math.PI)) * Math.sin((Math.PI * d) / range);
}

/** The items that can take focus, in order. Hidden ones have no boxes. */
const controlsOf = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLElement>("[data-dock-item]")).filter(
    (item) => !item.hasAttribute("disabled") && item.getClientRects().length > 0
  );

/**
 * Swells and pushes the items around the pointer, or a little around the
 * item with keyboard focus. One frame loop, running only while something
 * moves, reads the layout once per frame and writes transforms through
 * CSS variables.
 */
function useSwell(
  ref: React.RefObject<HTMLElement | null>,
  { magnify, range, vertical }: { magnify: number; range: number; vertical: boolean }
) {
  React.useEffect(() => {
    const root = ref.current;
    if (!root || magnify === 1) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");

    let pointer: number | null = null;
    let focused: Element | null = null;
    // Where the swell is and how strong. Both follow their targets.
    let place = 0;
    let power = 0;
    let frame = 0;
    let last = 0;

    const step = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 1 / 60;
      last = now;

      // Offsets ignore transforms, so these are the positions at rest.
      const box = root.getBoundingClientRect();
      const length = vertical ? root.offsetHeight : root.offsetWidth;
      const cells = Array.from(root.querySelectorAll<HTMLElement>("[data-dock-cell]"));
      const centers = cells.map((cell) =>
        vertical ? cell.offsetTop + cell.offsetHeight / 2 : cell.offsetLeft + cell.offsetWidth / 2
      );

      let target = place;
      let strength = 0;
      const held = centers[cells.findIndex((cell) => cell.contains(focused))];
      if (pointer !== null) {
        target = Math.max(0, Math.min(length, pointer - (vertical ? box.top : box.left)));
        strength = 1;
      } else if (focused && held !== undefined) {
        target = held;
        strength = 0.4;
      }

      // Appear where the pointer came in, without sliding over from before.
      if (power < 0.01) place = target;
      place += (target - place) * (1 - Math.exp(-dt * 24));
      power += (strength - power) * (1 - Math.exp(-dt * 13));
      const settled = Math.abs(strength - power) < 0.002 && Math.abs(target - place) < 0.1;
      if (settled) {
        place = target;
        power = strength;
      }

      const extra = (magnify - 1) * power;
      cells.forEach((cell, i) => {
        const distance = (centers[i] ?? 0) - place;
        cell.style.setProperty("--dock-scale", (1 + extra * swell(distance, range)).toFixed(4));
        cell.style.setProperty("--dock-shift", `${(extra * push(distance, range)).toFixed(2)}px`);
      });
      root.style.setProperty("--dock-before", `${(extra * push(place, range)).toFixed(2)}px`);
      root.style.setProperty(
        "--dock-after",
        `${(extra * push(length - place, range)).toFixed(2)}px`
      );

      frame = settled ? 0 : requestAnimationFrame(step);
      if (settled) last = 0;
    };
    const run = () => {
      if (query.matches) return;
      frame ||= requestAnimationFrame(step);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointer = vertical ? event.clientY : event.clientX;
      run();
    };
    const onLeave = () => {
      pointer = null;
      run();
    };
    const onFocusIn = (event: FocusEvent) => {
      const item = event.target as Element;
      focused = item.matches(":focus-visible") ? item : null;
      run();
    };
    const onFocusOut = () => {
      focused = null;
      run();
    };
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      power = 0;
      for (const node of [root, ...root.querySelectorAll<HTMLElement>("[data-dock-cell]")]) {
        for (const name of ["--dock-scale", "--dock-shift", "--dock-before", "--dock-after"]) {
          node.style.removeProperty(name);
        }
      }
    };

    root.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerleave", onLeave, { passive: true });
    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("focusout", onFocusOut);
    query.addEventListener("change", reset);
    return () => {
      reset();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
      query.removeEventListener("change", reset);
    };
  }, [ref, magnify, range, vertical]);
}

/**
 * A toolbar of icons that swell under the pointer and push their neighbors
 * aside.
 *
 * Position it with `className`. Its own box never changes size, so nothing
 * around it moves; the painted surface is a child with the slot
 * `dock-surface`, which takes the corner radius of the dock.
 *
 * It is a single Tab stop: the arrow keys move between items (mirrored in
 * RTL), Home and End jump to the ends, and Escape hides the tooltip. Touch
 * and reduced motion get the same dock without the swelling.
 */
const Dock = React.forwardRef<HTMLDivElement, DockProps>(
  (
    {
      className,
      children,
      label = "Dock",
      magnify = 1.6,
      range = 120,
      orientation = "horizontal",
      flip = false,
      onKeyDown,
      onFocus,
      ...props
    },
    ref
  ) => {
    const rootRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);
    const vertical = orientation === "vertical";
    useSwell(rootRef, { magnify, range, vertical });

    const [stop, setStop] = React.useState<string>();

    // Keep exactly one item in the tab order, also when that item is removed.
    React.useEffect(() => {
      if (!rootRef.current) return;
      const items = controlsOf(rootRef.current);
      if (!items.some((item) => item.dataset.dockItem === stop)) {
        setStop(items[0]?.dataset.dockItem);
      }
    });

    // Tooltips can be dismissed without moving the pointer or the focus.
    React.useEffect(() => {
      const root = rootRef.current;
      if (!root) return;
      const hide = (event: KeyboardEvent) => {
        if (event.key === "Escape") root.dataset.quiet = "";
      };
      const restore = () => {
        delete root.dataset.quiet;
      };
      document.addEventListener("keydown", hide);
      root.addEventListener("pointerenter", restore);
      root.addEventListener("focusin", restore);
      return () => {
        document.removeEventListener("keydown", hide);
        root.removeEventListener("pointerenter", restore);
        root.removeEventListener("focusin", restore);
      };
    }, []);

    const handleFocus = (event: React.FocusEvent<HTMLDivElement>) => {
      onFocus?.(event);
      const item = event.target.closest<HTMLElement>("[data-dock-item]");
      if (item) setStop(item.dataset.dockItem);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;
      const items = controlsOf(event.currentTarget);
      const index = items.findIndex((item) => item.contains(event.target as Node));
      if (index === -1) return;
      const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
      const forward = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
      const backward = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";

      let next: number;
      if (event.key === forward) next = (index + 1) % items.length;
      else if (event.key === backward) next = (index - 1 + items.length) % items.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = items.length - 1;
      else return;
      event.preventDefault();
      items[next]?.focus();
    };

    const context = React.useMemo(() => ({ orientation, flip, stop }), [orientation, flip, stop]);

    return (
      <div
        ref={rootRef}
        role="toolbar"
        aria-label={label}
        aria-orientation={orientation}
        data-slot="dock"
        data-orientation={orientation}
        className={cn(
          "group/dock relative isolate flex w-fit gap-1.5 rounded-[calc(var(--radius)+0.5rem)] p-2",
          vertical && "flex-col",
          className
        )}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        {...props}
      >
        {/* Grows with the items. Measured from the left edge in any direction. */}
        <div
          aria-hidden="true"
          data-slot="dock-surface"
          className={cn(
            "-z-10 absolute rounded-[inherit] border bg-popover shadow-lg",
            vertical
              ? "inset-x-0 top-[calc(var(--dock-before,0px)*-1)] bottom-[calc(var(--dock-after,0px)*-1)]"
              : "inset-y-0 right-[calc(var(--dock-after,0px)*-1)] left-[calc(var(--dock-before,0px)*-1)]"
          )}
        />
        <DockContext.Provider value={context}>{children}</DockContext.Provider>
      </div>
    );
  }
);
Dock.displayName = "Dock";

/** Shifts a cell along the dock. */
const shift = (vertical: boolean) =>
  vertical ? "translate-y-[var(--dock-shift,0px)]" : "translate-x-[var(--dock-shift,0px)]";

export interface DockItemProps extends React.AnchorHTMLAttributes<HTMLElement> {
  /** What the item is: its accessible name, shown as a tooltip. */
  label: string;
  /** Render a link to this address instead of a button. */
  href?: string;
  /** Mark the item as open or current with a dot. */
  active?: boolean;
  /** Dim the button and skip it. Links cannot be disabled. */
  disabled?: boolean;
  /** Render as the child element (Radix `Slot`), for example a router link around the icon. */
  asChild?: boolean;
}

/**
 * One button or link of a `Dock`, with its icon as the only child. Extra
 * props and the ref go to the button or link itself.
 */
const DockItem = React.forwardRef<HTMLElement, DockItemProps>(
  (
    { className, children, label, href, active = false, disabled, asChild = false, ...props },
    ref
  ) => {
    const { orientation, flip, stop } = useDock("DockItem");
    const id = React.useId();
    const vertical = orientation === "vertical";
    const link = asChild || href !== undefined;
    const Comp: React.ElementType = asChild ? Slot : link ? "a" : "button";

    return (
      <div
        data-slot="dock-item"
        data-dock-cell=""
        data-active={active ? "" : undefined}
        className={cn("group/dock-item relative shrink-0 hover:z-10", shift(vertical))}
      >
        <Comp
          ref={ref}
          href={href}
          type={link ? undefined : "button"}
          disabled={link ? undefined : disabled}
          data-dock-item={id}
          aria-label={label}
          aria-current={active ? (link ? "page" : "true") : undefined}
          tabIndex={stop === undefined || stop === id ? 0 : -1}
          className={cn(
            "relative flex size-10 scale-[var(--dock-scale,1)] items-center justify-center rounded-lg bg-secondary text-secondary-foreground outline-none transition-[color,background-color,box-shadow]",
            "hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
            "[&_svg:not([class*='size-'])]:size-5 [&_svg]:pointer-events-none [&_svg]:shrink-0",
            // Reaches into the gaps, so the pointer is always over some item.
            "before:-inset-1 before:absolute",
            vertical
              ? flip
                ? "origin-right rtl:origin-left"
                : "origin-left rtl:origin-right"
              : flip
                ? "origin-top"
                : "origin-bottom",
            className
          )}
          {...props}
        >
          {children}
        </Comp>
        {active ? (
          <span
            aria-hidden="true"
            data-slot="dock-indicator"
            className={cn(
              "pointer-events-none absolute size-1 rounded-full bg-primary",
              vertical
                ? cn("-translate-y-1/2 top-1/2", flip ? "-end-1.5" : "-start-1.5")
                : cn("-translate-x-1/2 left-1/2", flip ? "-top-1.5" : "-bottom-1.5")
            )}
          />
        ) : null}
        <span
          aria-hidden="true"
          data-slot="dock-label"
          className={cn(
            // Not displayed at rest, so a long label never widens the page.
            "pointer-events-none absolute hidden whitespace-nowrap rounded-md bg-foreground px-2 py-1 font-medium text-background text-xs opacity-0 transition-[opacity,display] transition-discrete duration-150",
            "group-hover/dock-item:block group-hover/dock-item:opacity-100 starting:group-hover/dock-item:opacity-0",
            "group-has-focus-visible/dock-item:block group-has-focus-visible/dock-item:opacity-100 starting:group-has-focus-visible/dock-item:opacity-0",
            "group-data-quiet/dock:hidden!",
            // Clears the item at whatever size it is.
            vertical
              ? cn(
                  "-translate-y-1/2 top-1/2",
                  flip
                    ? "end-[calc(100%*var(--dock-scale,1)+0.75rem)]"
                    : "start-[calc(100%*var(--dock-scale,1)+0.75rem)]"
                )
              : cn(
                  "-translate-x-1/2 left-1/2",
                  flip
                    ? "top-[calc(100%*var(--dock-scale,1)+0.75rem)]"
                    : "bottom-[calc(100%*var(--dock-scale,1)+0.75rem)]"
                )
          )}
        >
          {label}
        </span>
      </div>
    );
  }
);
DockItem.displayName = "DockItem";

export type DockSeparatorProps = React.HTMLAttributes<HTMLHRElement>;

/** A hairline between two groups of items. */
const DockSeparator = React.forwardRef<HTMLHRElement, DockSeparatorProps>(
  ({ className, ...props }, ref) => {
    const vertical = useDock("DockSeparator").orientation === "vertical";
    return (
      <hr
        ref={ref}
        aria-orientation={vertical ? "horizontal" : "vertical"}
        data-slot="dock-separator"
        data-dock-cell=""
        className={cn(
          "shrink-0 self-center border-0 bg-border",
          vertical ? "my-1 h-px w-7" : "mx-1 h-7 w-px",
          shift(vertical),
          className
        )}
        {...props}
      />
    );
  }
);
DockSeparator.displayName = "DockSeparator";

export { Dock, DockItem, DockSeparator };
