"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface CompareSliderProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "children"> {
  /** Shown on the start side of the divider, or above it. Sizes the component. */
  before: React.ReactNode;
  /** Shown on the end side of the divider, or below it. Stretched to the same size. */
  after: React.ReactNode;
  /** Position of the divider, from 0 to 100. Pair it with `onValueChange`. */
  value?: number;
  /** Position of the divider at first, when uncontrolled. */
  defaultValue?: number;
  /** Called with the new position while the divider moves. */
  onValueChange?: (value: number) => void;
  /** Direction the divider moves in. */
  orientation?: "horizontal" | "vertical";
  /** Small caption on the `before` side. Covered together with it. */
  beforeLabel?: React.ReactNode;
  /** Small caption on the `after` side. */
  afterLabel?: React.ReactNode;
  /** Accessible name of the slider. */
  "aria-label"?: string;
}

function useControllableState<T>(
  prop: T | undefined,
  defaultProp: T,
  onChange?: (value: T) => void
) {
  const [state, setState] = React.useState(defaultProp);
  const controlled = prop !== undefined;
  const value = controlled ? prop : state;
  const setValue = React.useCallback(
    (next: T) => {
      if (!controlled) setState(next);
      onChange?.(next);
    },
    [controlled, onChange]
  );
  return [value, setValue] as const;
}

const labelClasses =
  "absolute rounded-md bg-background/75 px-2 py-1 font-medium text-foreground text-xs shadow-xs backdrop-blur-sm";

/** Eases the divider and everything that moves with it, for jumps but not for drags. */
const glideClasses =
  "group-data-glide/compare:transition-transform group-data-glide/compare:duration-300 group-data-glide/compare:ease-out motion-reduce:transition-none";

/**
 * Two versions of one thing under a divider that can be dragged to compare
 * them.
 *
 * The slots take any content. They are stacked exactly, so give both the same
 * proportions, and describe each one (`alt`, `aria-label`) since both are
 * always read. The control is a real range input laid over the whole area: it
 * can be dragged from anywhere, works with touch and screen readers, and
 * moves with the arrow keys (2%), Shift or Page Up and Down (10%), Home, and
 * End. Links and buttons inside the slots are therefore out of reach.
 */
const CompareSlider = React.forwardRef<HTMLDivElement, CompareSliderProps>(
  (
    {
      className,
      style,
      before,
      after,
      value: valueProp,
      defaultValue = 50,
      onValueChange,
      orientation = "horizontal",
      beforeLabel,
      afterLabel,
      "aria-label": ariaLabel = "Comparison position",
      ...props
    },
    ref
  ) => {
    const rootRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);
    const [value, setValue] = useControllableState(valueProp, defaultValue, onValueChange);
    const position = Math.min(100, Math.max(0, value));
    const vertical = orientation === "vertical";

    /** Ease to a new position after a jump, but stay glued to the hand while dragging. */
    const glide = (on: boolean) => {
      const root = rootRef.current;
      if (!root) return;
      if (on) root.dataset.glide = "";
      else delete root.dataset.glide;
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
      // The divider goes the way the arrow points. Browsers disagree on this
      // for vertical ranges, so every key is handled here.
      const forward = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
      const backward = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
      const step = event.shiftKey ? 10 : 2;
      let next: number;
      if (event.key === forward) next = position + step;
      else if (event.key === backward) next = position - step;
      else if (event.key === "PageDown") next = position + 10;
      else if (event.key === "PageUp") next = position - 10;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = 100;
      else return;
      event.preventDefault();
      glide(true);
      setValue(Math.min(100, Math.max(0, next)));
    };

    return (
      <div
        ref={rootRef}
        data-slot="compare-slider"
        data-orientation={orientation}
        className={cn(
          "group/compare relative isolate grid select-none overflow-hidden rounded-xl border bg-muted *:[grid-area:1/1]",
          // How far the divider has moved, as the two values of a translation.
          vertical
            ? "[--compare-shift:0,calc(var(--compare)*1%)] [--compare-pane:0,calc(var(--compare)*1%-100%)] [--compare-hold:0,calc(100%-var(--compare)*1%)]"
            : "[--compare-shift:calc(var(--compare)*1%),0] [--compare-pane:calc(var(--compare)*1%-100%),0] [--compare-hold:calc(100%-var(--compare)*1%),0] rtl:[--compare-shift:calc(var(--compare)*-1%),0] rtl:[--compare-pane:calc(100%-var(--compare)*1%),0] rtl:[--compare-hold:calc(var(--compare)*1%-100%),0]",
          className
        )}
        style={{ "--compare": position, ...style } as React.CSSProperties}
        {...props}
      >
        <div data-slot="compare-slider-after" className="relative -z-10 grid min-w-0">
          {after}
          {afterLabel ? (
            <span className={cn(labelClasses, vertical ? "start-3 bottom-3" : "end-3 bottom-3")}>
              {afterLabel}
            </span>
          ) : null}
        </div>
        {/* The pane slides with the divider while its content holds still. */}
        <div
          data-slot="compare-slider-before"
          className={cn(
            "transform-[translate(var(--compare-pane))] grid min-w-0 overflow-hidden",
            glideClasses
          )}
        >
          <div
            className={cn(
              "transform-[translate(var(--compare-hold))] relative grid min-w-0",
              glideClasses
            )}
          >
            {before}
            {beforeLabel ? (
              <span className={cn(labelClasses, vertical ? "start-3 top-3" : "start-3 bottom-3")}>
                {beforeLabel}
              </span>
            ) : null}
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step="any"
          value={position}
          aria-label={ariaLabel}
          aria-valuetext={`${Math.round(position)}%`}
          aria-orientation={orientation}
          data-slot="compare-slider-input"
          className={cn(
            "z-20 m-0 cursor-ew-resize appearance-none bg-transparent opacity-0",
            // The thumb is as long as the divider, so the line can be grabbed
            // anywhere, and reaches half its own width past either end, which
            // keeps its center exactly on the line.
            "[&::-webkit-slider-runnable-track]:size-full [&::-webkit-slider-thumb]:size-full [&::-webkit-slider-thumb]:appearance-none",
            "[&::-moz-range-thumb]:size-full [&::-moz-range-thumb]:rounded-none [&::-moz-range-thumb]:border-0",
            vertical
              ? "-mt-6 -mb-6 h-[calc(100%+3rem)] w-full cursor-ns-resize touch-pan-x [direction:ltr] [writing-mode:vertical-lr] [&::-moz-range-thumb]:h-12 [&::-webkit-slider-thumb]:h-12"
              : "-mx-6 h-full w-[calc(100%+3rem)] touch-pan-y [&::-moz-range-thumb]:w-12 [&::-webkit-slider-thumb]:w-12"
          )}
          onChange={(event) => setValue(Number(event.target.value))}
          onKeyDown={handleKeyDown}
          onPointerDown={() => glide(true)}
          onPointerMove={(event) => {
            if (event.buttons > 0) glide(false);
          }}
        />
        <div
          aria-hidden="true"
          data-slot="compare-slider-divider"
          className={cn(
            "transform-[translate(var(--compare-shift))] pointer-events-none relative z-10",
            glideClasses
          )}
        >
          <span
            className={cn(
              "absolute bg-background ring-1 ring-black/10 dark:bg-foreground",
              vertical
                ? "-translate-y-1/2 inset-x-0 top-0 h-0.5"
                : "-translate-x-1/2 inset-y-0 start-0 w-0.5 rtl:translate-x-1/2"
            )}
          />
          <span
            data-slot="compare-slider-handle"
            className={cn(
              "absolute grid size-9 place-items-center rounded-full bg-background text-foreground shadow-md ring-1 ring-black/10 transition-[scale,box-shadow] duration-200 ease-out dark:bg-foreground dark:text-background",
              "group-active/compare:scale-90 group-has-focus-visible/compare:ring-[3px] group-has-focus-visible/compare:ring-ring/60",
              vertical
                ? "-translate-x-1/2 -translate-y-1/2 top-0 left-1/2 rotate-90"
                : "-translate-x-1/2 -translate-y-1/2 start-0 top-1/2 rtl:translate-x-1/2"
            )}
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-4">
              <path
                d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>
      </div>
    );
  }
);
CompareSlider.displayName = "CompareSlider";

export { CompareSlider };
