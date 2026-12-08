"use client";

import { Loading03Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Slot } from "@radix-ui/react-slot";
import * as React from "react";

import { cn } from "@/lib/utils";

type StepperOrientation = "horizontal" | "vertical";

type StepperState = "active" | "completed" | "inactive";

const STEPPER_SELECTOR = '[data-slot="stepper"]';
const TRIGGER_SELECTOR = '[data-slot="stepper-trigger"]';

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

/** The triggers of one stepper that can take focus, in document order. */
function enabledTriggers(root: HTMLElement) {
  return Array.from(root.querySelectorAll<HTMLElement>(TRIGGER_SELECTOR)).filter(
    (trigger) =>
      trigger.closest(STEPPER_SELECTOR) === root && !trigger.hasAttribute("data-disabled")
  );
}

/** Arrow keys, Home, and End move focus between the enabled triggers. */
function moveFocus(event: React.KeyboardEvent<HTMLElement>, orientation: StepperOrientation) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

  const current = event.currentTarget;
  const root = current.closest<HTMLElement>(STEPPER_SELECTOR);
  if (!root) return;

  const triggers = enabledTriggers(root);
  const index = triggers.indexOf(current);
  if (index === -1) return;

  const vertical = orientation === "vertical";
  const rtl = getComputedStyle(current).direction === "rtl";
  const previousKey = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
  const nextKey = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";

  let target: HTMLElement | undefined;
  if (event.key === previousKey) target = triggers[index - 1];
  else if (event.key === nextKey) target = triggers[index + 1];
  else if (event.key === "Home") target = triggers[0];
  else if (event.key === "End") target = triggers[triggers.length - 1];
  else return;

  event.preventDefault();
  target?.focus();
}

interface StepperContextValue {
  value: number;
  setValue: (step: number) => void;
  orientation: StepperOrientation;
  tabStop: number | null;
  setTabStop: (step: number) => void;
}

const StepperContext = React.createContext<StepperContextValue | null>(null);

function useStepper(part: string) {
  const context = React.useContext(StepperContext);
  if (!context) throw new Error(`${part} must be rendered inside a Stepper.`);
  return context;
}

interface StepperItemContextValue {
  step: number;
  state: StepperState;
  disabled: boolean;
  loading: boolean;
  setHasTrigger: (hasTrigger: boolean) => void;
}

const StepperItemContext = React.createContext<StepperItemContextValue | null>(null);

function useStepperItem(part: string) {
  const context = React.useContext(StepperItemContext);
  if (!context) throw new Error(`${part} must be rendered inside a StepperItem.`);
  return context;
}

export interface StepperProps
  extends Omit<React.ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange"> {
  /** The active step, counted from 1 (controlled). */
  value?: number;
  /** The step that is active on first render (uncontrolled). */
  defaultValue?: number;
  /** Called with the step number when a trigger selects a step. */
  onValueChange?: (value: number) => void;
  /** Layout direction. Also decides which arrow keys move between triggers. */
  orientation?: StepperOrientation;
}

/**
 * Progress through a sequence of numbered steps, such as a checkout or an
 * onboarding flow. Composable: lay the parts out however the design needs.
 *
 * The steps are an ordered list; the current one is marked with
 * `aria-current="step"`. The triggers form one tab stop: Left and Right (Up
 * and Down when vertical, mirrored in right-to-left layouts) move focus
 * between the enabled triggers, Home and End jump to the ends, and Enter or
 * Space selects the focused step. Steps before the active one count as
 * completed. A `value` past the last step marks every step completed.
 */
const Stepper = React.forwardRef<HTMLDivElement, StepperProps>(
  (
    {
      value: valueProp,
      defaultValue = 1,
      onValueChange,
      orientation = "horizontal",
      className,
      ...props
    },
    ref
  ) => {
    const [value, setValue] = useControllableState(valueProp, defaultValue, onValueChange);

    // The tab stop follows the active step until focus moves to another
    // trigger, and returns to the active step whenever that step changes.
    const [roving, setRoving] = React.useState<{ step: number; value: number } | null>(null);
    const tabStop = roving && roving.value === value ? roving.step : null;
    const setTabStop = React.useCallback(
      (step: number) => {
        setRoving((previous) =>
          previous && previous.step === step && previous.value === value
            ? previous
            : { step, value }
        );
      },
      [value]
    );

    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const setRootRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref]
    );

    // Keep the list reachable by Tab: when the active step has no enabled
    // trigger (it is disabled, or the flow is finished), hand the tab stop to
    // the first trigger that can take focus.
    React.useEffect(() => {
      const root = rootRef.current;
      if (!root) return;
      const triggers = enabledTriggers(root);
      if (triggers.length === 0 || triggers.some((trigger) => trigger.tabIndex === 0)) return;
      const step = Number(triggers[0]?.getAttribute("data-step"));
      if (Number.isFinite(step)) setTabStop(step);
    });

    const context = React.useMemo(
      () => ({ value, setValue, orientation, tabStop, setTabStop }),
      [value, setValue, orientation, tabStop, setTabStop]
    );

    return (
      <StepperContext.Provider value={context}>
        <div
          ref={setRootRef}
          data-slot="stepper"
          data-orientation={orientation}
          className={cn(
            "flex w-full flex-col gap-4 data-[orientation=vertical]:flex-row data-[orientation=vertical]:gap-6",
            className
          )}
          {...props}
        />
      </StepperContext.Provider>
    );
  }
);
Stepper.displayName = "Stepper";

export type StepperListProps = React.ComponentPropsWithoutRef<"ol">;

/**
 * The ordered list that holds the steps. Keep `StepperContent` panels outside
 * of it, as siblings inside `Stepper`.
 */
const StepperList = React.forwardRef<HTMLOListElement, StepperListProps>(
  ({ className, ...props }, ref) => {
    const { orientation } = useStepper("StepperList");
    return (
      <ol
        ref={ref}
        // biome-ignore lint/a11y/noRedundantRoles: Safari stops exposing a list as a list once its markers are removed with list-style none; the explicit role keeps the step count announced.
        role="list"
        data-slot="stepper-list"
        data-orientation={orientation}
        className={cn(
          "flex min-w-0 list-none items-center gap-2 data-[orientation=horizontal]:w-full data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch data-[orientation=vertical]:gap-0",
          className
        )}
        {...props}
      />
    );
  }
);
StepperList.displayName = "StepperList";

export interface StepperItemProps extends React.ComponentPropsWithoutRef<"li"> {
  /** The step number this item stands for, counted from 1. */
  step: number;
  /** Force the completed state on or off. By default a step is completed once the active step has moved past it. */
  completed?: boolean;
  /** Disable the step: its trigger cannot be focused or selected. */
  disabled?: boolean;
  /** Show a spinner in the indicator while this is the active step. */
  loading?: boolean;
}

/**
 * One step. Derives its state from the active step and exposes it as
 * `data-state`: `active`, `completed`, or `inactive`.
 *
 * An item without a `StepperTrigger` (a read-only progress display) carries
 * `aria-current="step"` itself when it is the active one.
 */
const StepperItem = React.forwardRef<HTMLLIElement, StepperItemProps>(
  ({ step, completed, disabled = false, loading = false, className, ...props }, ref) => {
    const { value, orientation } = useStepper("StepperItem");
    const [hasTrigger, setHasTrigger] = React.useState(false);

    const isActive = step === value;
    const isCompleted = completed ?? step < value;
    const isLoading = loading && isActive;
    const state: StepperState = isActive ? "active" : isCompleted ? "completed" : "inactive";

    const context = React.useMemo(
      () => ({ step, state, disabled, loading: isLoading, setHasTrigger }),
      [step, state, disabled, isLoading]
    );

    return (
      <StepperItemContext.Provider value={context}>
        <li
          ref={ref}
          aria-current={isActive && !hasTrigger ? "step" : undefined}
          data-slot="stepper-item"
          data-state={state}
          data-orientation={orientation}
          data-completed={isCompleted ? "" : undefined}
          data-disabled={disabled ? "" : undefined}
          data-loading={isLoading ? "" : undefined}
          className={cn(
            "group/stepper-item relative flex min-w-0 items-center gap-2",
            "data-[orientation=horizontal]:has-[>[data-slot=stepper-separator]]:flex-1",
            "data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-start data-[orientation=vertical]:not-last:pb-6",
            className
          )}
          {...props}
        />
      </StepperItemContext.Provider>
    );
  }
);
StepperItem.displayName = "StepperItem";

export interface StepperTriggerProps extends React.ComponentPropsWithoutRef<"button"> {
  /** Render as the child element (Radix `Slot`), e.g. a router link for a step that has its own URL. */
  asChild?: boolean;
}

/**
 * The button that selects its step. Wrap the indicator, title, and
 * description in it so they form its accessible name.
 *
 * Call `event.preventDefault()` in `onClick` to veto the change, for example
 * while the current step is invalid.
 */
const StepperTrigger = React.forwardRef<HTMLButtonElement, StepperTriggerProps>(
  (
    {
      asChild = false,
      className,
      disabled: disabledProp,
      type,
      onClick,
      onFocus,
      onKeyDown,
      ...props
    },
    ref
  ) => {
    const { setValue, orientation, tabStop, setTabStop } = useStepper("StepperTrigger");
    const item = useStepperItem("StepperTrigger");
    const { step, state, setHasTrigger } = item;

    const disabled = item.disabled || disabledProp === true;
    const isTabStop = tabStop === null ? state === "active" : tabStop === step;

    React.useEffect(() => {
      setHasTrigger(true);
      return () => setHasTrigger(false);
    }, [setHasTrigger]);

    const Comp = asChild ? Slot : "button";

    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : (type ?? "button")}
        disabled={asChild ? undefined : disabled}
        aria-current={state === "active" ? "step" : undefined}
        aria-disabled={asChild && disabled ? true : undefined}
        tabIndex={isTabStop && !disabled ? 0 : -1}
        data-slot="stepper-trigger"
        data-state={state}
        data-orientation={orientation}
        data-step={step}
        data-disabled={disabled ? "" : undefined}
        className={cn(
          "inline-flex min-w-0 items-center gap-2 rounded-md text-start outline-none transition-[color,box-shadow]",
          "focus-visible:ring-[3px] focus-visible:ring-ring/50",
          "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
          "data-[orientation=vertical]:items-start data-[orientation=vertical]:gap-3",
          className
        )}
        onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
          if (disabled) {
            event.preventDefault();
            return;
          }
          onClick?.(event);
          if (!event.defaultPrevented) setValue(step);
        }}
        onFocus={(event: React.FocusEvent<HTMLButtonElement>) => {
          onFocus?.(event);
          if (!disabled) setTabStop(step);
        }}
        onKeyDown={(event: React.KeyboardEvent<HTMLButtonElement>) => {
          onKeyDown?.(event);
          if (!event.defaultPrevented) moveFocus(event, orientation);
        }}
        {...props}
      />
    );
  }
);
StepperTrigger.displayName = "StepperTrigger";

export type StepperIndicatorProps = React.ComponentPropsWithoutRef<"span">;

/**
 * The marker of a step: its number (or your children, such as an icon), a
 * tick once the step is completed, and a spinner while it is loading. The
 * tick and the spinner carry visually hidden text for screen readers.
 */
const StepperIndicator = React.forwardRef<HTMLSpanElement, StepperIndicatorProps>(
  ({ children, className, ...props }, ref) => {
    const { step, state, loading } = useStepperItem("StepperIndicator");

    let content: React.ReactNode = children ?? step;
    if (loading) {
      content = (
        <>
          <HugeiconsIcon
            icon={Loading03Icon}
            strokeWidth={2}
            aria-hidden="true"
            className="animate-spin"
          />
          <span className="sr-only">Loading</span>
        </>
      );
    } else if (state === "completed") {
      content = (
        <>
          <HugeiconsIcon icon={Tick02Icon} strokeWidth={2.5} aria-hidden="true" />
          <span className="sr-only">Completed</span>
        </>
      );
    }

    return (
      <span
        ref={ref}
        data-slot="stepper-indicator"
        data-state={state}
        className={cn(
          "relative flex size-6 shrink-0 items-center justify-center rounded-full bg-muted font-medium text-muted-foreground text-xs tabular-nums transition-colors",
          "data-[state=active]:bg-primary data-[state=completed]:bg-primary data-[state=active]:text-primary-foreground data-[state=completed]:text-primary-foreground",
          "[&_svg:not([class*='size-'])]:size-3.5 [&_svg]:pointer-events-none [&_svg]:shrink-0",
          className
        )}
        {...props}
      >
        {content}
      </span>
    );
  }
);
StepperIndicator.displayName = "StepperIndicator";

export type StepperTitleProps = React.ComponentPropsWithoutRef<"span">;

/** The name of a step. A `<span>`, so it is valid inside the trigger button. */
const StepperTitle = React.forwardRef<HTMLSpanElement, StepperTitleProps>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      data-slot="stepper-title"
      className={cn(
        "block font-medium text-sm leading-6 transition-colors group-data-[state=inactive]/stepper-item:text-muted-foreground",
        className
      )}
      {...props}
    />
  )
);
StepperTitle.displayName = "StepperTitle";

export type StepperDescriptionProps = React.ComponentPropsWithoutRef<"span">;

/** Supporting text under the title of a step. */
const StepperDescription = React.forwardRef<HTMLSpanElement, StepperDescriptionProps>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      data-slot="stepper-description"
      className={cn("block text-muted-foreground text-sm", className)}
      {...props}
    />
  )
);
StepperDescription.displayName = "StepperDescription";

export type StepperSeparatorProps = React.ComponentPropsWithoutRef<"div">;

/**
 * The connector from a step to the next one. Decorative; it fills with the
 * primary color once its step is completed. In a vertical stepper it runs
 * down from the indicator to the end of the item.
 */
const StepperSeparator = React.forwardRef<HTMLDivElement, StepperSeparatorProps>(
  ({ className, ...props }, ref) => {
    const { orientation } = useStepper("StepperSeparator");
    const { state } = useStepperItem("StepperSeparator");
    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-slot="stepper-separator"
        data-state={state}
        data-orientation={orientation}
        className={cn(
          "rounded-full bg-border transition-colors duration-300 data-[state=completed]:bg-primary",
          "data-[orientation=horizontal]:h-0.5 data-[orientation=horizontal]:min-w-4 data-[orientation=horizontal]:flex-1",
          "data-[orientation=vertical]:absolute data-[orientation=vertical]:start-[11px] data-[orientation=vertical]:top-7 data-[orientation=vertical]:bottom-1 data-[orientation=vertical]:w-0.5",
          className
        )}
        {...props}
      />
    );
  }
);
StepperSeparator.displayName = "StepperSeparator";

export interface StepperContentProps extends React.ComponentPropsWithoutRef<"div"> {
  /** The step this panel belongs to. */
  step: number;
  /** Keep the panel mounted (and `hidden`) while its step is inactive, e.g. to preserve form state. */
  forceMount?: boolean;
}

/**
 * The panel for one step, rendered only while that step is active. Place it
 * inside `Stepper`, outside of `StepperList`.
 */
const StepperContent = React.forwardRef<HTMLDivElement, StepperContentProps>(
  ({ step, forceMount = false, className, ...props }, ref) => {
    const { value } = useStepper("StepperContent");
    const isActive = step === value;
    if (!isActive && !forceMount) return null;
    return (
      <div
        ref={ref}
        hidden={!isActive}
        data-slot="stepper-content"
        data-state={isActive ? "active" : "inactive"}
        className={cn("min-w-0 flex-1", className)}
        {...props}
      />
    );
  }
);
StepperContent.displayName = "StepperContent";

export {
  Stepper,
  StepperContent,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
};
