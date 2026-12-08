"use client";

import { MinusSignIcon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { type VariantProps, cva } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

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

/** Restore a custom control when the form that owns it is reset. */
function useFormReset(
  controlRef: React.RefObject<{ form: HTMLFormElement | null } | null>,
  onReset: () => void
) {
  const callbackRef = React.useRef(onReset);
  React.useEffect(() => {
    callbackRef.current = onReset;
  });
  React.useEffect(() => {
    const form = controlRef.current?.form;
    if (!form) return;
    const handleReset = () => callbackRef.current();
    form.addEventListener("reset", handleReset);
    return () => form.removeEventListener("reset", handleReset);
  }, [controlRef]);
}

/** Number of decimal places in a number, exponent notation included. */
function countDecimals(value: number) {
  if (!Number.isFinite(value)) return 0;
  const [mantissa = "", exponent = "0"] = String(value).toLowerCase().split("e");
  const decimals = (mantissa.split(".")[1] ?? "").length - Number(exponent);
  return Math.min(20, Math.max(0, decimals));
}

/** Decimal rounding without binary drift: 0.1 + 0.2 becomes 0.3, not 0.30000000000000004. */
function roundTo(value: number, precision: number) {
  const shifted = Math.round(Number(`${value}e${precision}`));
  const rounded = Number(`${shifted}e${-precision}`);
  return Number.isNaN(rounded) ? Number(value.toFixed(precision)) : rounded;
}

function clamp(value: number, min?: number, max?: number) {
  return Math.min(
    max ?? Number.POSITIVE_INFINITY,
    Math.max(min ?? Number.NEGATIVE_INFINITY, value)
  );
}

/** Parse typed text. Accepts a decimal comma and ignores spaces and grouping commas. */
function parseNumber(text: string) {
  let normalized = text.trim().replaceAll(" ", "").replaceAll("−", "-");
  if (normalized.includes(",")) {
    const isGrouping = normalized.includes(".") || normalized.split(",").length > 2;
    normalized = isGrouping ? normalized.replaceAll(",", "") : normalized.replace(",", ".");
  }
  if (normalized === "") return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

function formatNumber(value: number | null, precision: number) {
  if (value === null) return "";
  return value.toFixed(Math.max(precision, countDecimals(value)));
}

const numberInputVariants = cva(
  "flex w-full min-w-0 overflow-hidden rounded-md border border-input bg-transparent shadow-xs transition-[color,box-shadow] has-[input:focus-visible]:border-ring has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-destructive/20 has-[input:focus-visible]:ring-[3px] has-[input:focus-visible]:ring-ring/50 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 dark:bg-input/30",
  {
    variants: {
      size: {
        default: "h-9",
        sm: "h-8",
        lg: "h-10",
      },
    },
    defaultVariants: {
      size: "default",
    },
  }
);

const stepButtonClassName =
  "flex aspect-square h-full shrink-0 touch-manipulation select-none items-center justify-center border-input text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-accent-foreground active:bg-accent disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0";

export interface NumberInputProps
  extends Omit<
      React.InputHTMLAttributes<HTMLInputElement>,
      "value" | "defaultValue" | "onChange" | "min" | "max" | "step" | "size" | "type" | "role"
    >,
    VariantProps<typeof numberInputVariants> {
  /** The value (controlled). Pass `null` for an empty field. */
  value?: number | null;
  /** The initial value (uncontrolled). */
  defaultValue?: number | null;
  /** Called with the committed value, or `null` when the field is emptied. */
  onValueChange?: (value: number | null) => void;
  /** Smallest allowed value. Typed values are clamped to it on commit. */
  min?: number;
  /** Largest allowed value. Typed values are clamped to it on commit. */
  max?: number;
  /** Amount added or removed by the buttons and the Arrow keys. */
  step?: number;
  /** Amount for PageUp, PageDown and Shift+Arrow. Defaults to ten steps. */
  largeStep?: number;
  /** Decimal places kept and displayed. Defaults to the decimals of `step`. */
  precision?: number;
}

/**
 * A numeric field with joined decrement and increment buttons, following the
 * WAI-ARIA spinbutton pattern.
 *
 * ArrowUp/ArrowDown change the value by `step`; PageUp/PageDown and
 * Shift+Arrow by `largeStep`; Home/End jump to `min`/`max` when they are set.
 * Typing is free-form: the text is parsed, rounded to `precision`, clamped
 * and reformatted on blur or Enter. The buttons repeat while held, disable at
 * the bounds and stay out of the tab order, since the keyboard already covers
 * them. The ref and native input props (`name`, `required`, `aria-invalid`,
 * ...) go to the input, so it submits with forms; `className` goes to the root.
 */
const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(
  (
    {
      value: valueProp,
      defaultValue,
      onValueChange,
      min,
      max,
      step: stepProp = 1,
      largeStep: largeStepProp,
      precision: precisionProp,
      size,
      disabled = false,
      readOnly = false,
      className,
      id,
      onBlur,
      onKeyDown,
      ...props
    },
    forwardedRef
  ) => {
    const [value, setValue] = useControllableState<number | null>(
      valueProp,
      defaultValue ?? null,
      onValueChange
    );
    /** The text being typed, or `null` when the field shows the committed value. */
    const [draft, setDraft] = React.useState<string | null>(null);

    const step = Math.abs(stepProp) || 1;
    const largeStep = Math.abs(largeStepProp ?? step * 10) || step;
    const precision = Math.min(20, Math.max(0, Math.trunc(precisionProp ?? countDecimals(step))));
    const locked = disabled || readOnly;

    const generatedId = React.useId();
    const inputId = id ?? generatedId;

    const inputRef = React.useRef<HTMLInputElement | null>(null);
    const setInputRef = React.useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef]
    );

    const initialValue = React.useRef(value);
    useFormReset(inputRef, () => {
      setDraft(null);
      setValue(initialValue.current);
    });

    /** Latest state for the hold-to-repeat timer, which outlives a single render. */
    const latest = React.useRef({ value, draft, min, max, precision, locked, setValue });
    React.useEffect(() => {
      latest.current = { value, draft, min, max, precision, locked, setValue };
    });

    /** Commit a number. Returns false when nothing changed, e.g. at a bound. */
    const commit = React.useCallback((resolve: (current: number | null) => number) => {
      const state = latest.current;
      if (state.locked) return false;
      const typed = state.draft === null ? null : parseNumber(state.draft);
      const next = clamp(
        roundTo(resolve(typed ?? state.value), state.precision),
        state.min,
        state.max
      );
      state.draft = null;
      setDraft(null);
      if (next === state.value) return false;
      state.value = next;
      state.setValue(next);
      return true;
    }, []);

    const stepBy = React.useCallback(
      (delta: number) => commit((current) => (current === null ? 0 : current + delta)),
      [commit]
    );

    const commitDraft = (text: string) => {
      setDraft(null);
      if (text.trim() === "") {
        if (value !== null) setValue(null);
        return;
      }
      const parsed = parseNumber(text);
      if (parsed === null) return;
      const next = clamp(roundTo(parsed, precision), min, max);
      if (next !== value) setValue(next);
    };

    const repeatTimer = React.useRef<number | null>(null);
    const stopRepeat = React.useCallback(() => {
      if (repeatTimer.current === null) return;
      window.clearTimeout(repeatTimer.current);
      repeatTimer.current = null;
    }, []);
    React.useEffect(() => stopRepeat, [stopRepeat]);

    const startRepeat = (delta: number) => {
      stopRepeat();
      if (!stepBy(delta)) return;
      let delay = 400;
      const tick = () => {
        repeatTimer.current = null;
        if (!stepBy(delta)) return;
        delay = delay === 400 ? 120 : Math.max(40, delay * 0.9);
        repeatTimer.current = window.setTimeout(tick, delay);
      };
      repeatTimer.current = window.setTimeout(tick, delay);
    };

    const stepButtonProps = (delta: number) => ({
      tabIndex: -1,
      "aria-controls": inputId,
      onMouseDown: (event: React.MouseEvent) => event.preventDefault(),
      onPointerDown: (event: React.PointerEvent) => {
        if (event.button !== 0) return;
        if (event.pointerType === "mouse") inputRef.current?.focus();
        startRepeat(delta);
      },
      onPointerUp: stopRepeat,
      onPointerLeave: stopRepeat,
      onPointerCancel: stopRepeat,
      onClick: (event: React.MouseEvent) => {
        if (event.detail === 0) stepBy(delta);
      },
    });

    const atMin = value !== null && min !== undefined && value <= min;
    const atMax = value !== null && max !== undefined && value >= max;

    return (
      <div
        data-slot="number-input"
        data-disabled={disabled ? "" : undefined}
        className={cn(numberInputVariants({ size }), className)}
      >
        <button
          type="button"
          {...stepButtonProps(-step)}
          data-slot="number-input-decrement"
          aria-label="Decrease value"
          disabled={locked || atMin}
          className={cn(stepButtonClassName, "border-e")}
        >
          <HugeiconsIcon icon={MinusSignIcon} strokeWidth={2} aria-hidden="true" />
        </button>
        <input
          ref={setInputRef}
          id={inputId}
          type="text"
          role="spinbutton"
          inputMode="decimal"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          aria-valuenow={value ?? undefined}
          aria-valuemin={min}
          aria-valuemax={max}
          data-slot="number-input-field"
          disabled={disabled}
          readOnly={readOnly}
          className="h-full w-full min-w-0 flex-1 bg-transparent px-3 text-center text-base tabular-nums outline-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed md:text-sm"
          {...props}
          value={draft ?? formatNumber(value, precision)}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={(event) => {
            if (draft !== null) commitDraft(draft);
            onBlur?.(event);
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.defaultPrevented) return;
            switch (event.key) {
              case "ArrowUp":
                event.preventDefault();
                stepBy(event.shiftKey ? largeStep : step);
                break;
              case "ArrowDown":
                event.preventDefault();
                stepBy(event.shiftKey ? -largeStep : -step);
                break;
              case "PageUp":
                event.preventDefault();
                stepBy(largeStep);
                break;
              case "PageDown":
                event.preventDefault();
                stepBy(-largeStep);
                break;
              case "Home":
                if (min === undefined || locked) break;
                event.preventDefault();
                commit(() => min);
                break;
              case "End":
                if (max === undefined || locked) break;
                event.preventDefault();
                commit(() => max);
                break;
              case "Enter":
                if (draft !== null) commitDraft(draft);
                break;
            }
          }}
        />
        <button
          type="button"
          {...stepButtonProps(step)}
          data-slot="number-input-increment"
          aria-label="Increase value"
          disabled={locked || atMax}
          className={cn(stepButtonClassName, "border-s")}
        >
          <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
    );
  }
);
NumberInput.displayName = "NumberInput";

export { NumberInput, numberInputVariants };
