"use client";

import * as React from "react";

import { type ButtonProps, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Seconds the confirmation stays up. */
const HOLD = 2;

type CopyState = "idle" | "copied" | "failed";

export interface CopyButtonProps extends Omit<ButtonProps, "asChild" | "value" | "onCopy"> {
  /** Text to copy, or a function that returns it at the moment of the click. */
  value: string | (() => string);
  /** Visible text beside the icon. Without it the button is icon-only. */
  children?: React.ReactNode;
  /** Accessible name of an icon-only button. Say what is copied. */
  label?: string;
  /** Replaces the visible text for a moment, and is announced. */
  copiedLabel?: string;
  /** Announced when the browser refuses to copy. */
  failedLabel?: string;
  /** Called with the text once it is on the clipboard. */
  onCopy?: (text: string) => void;
}

/**
 * Copies through a hidden text field, for pages where the Clipboard API is
 * missing (no HTTPS) or blocked (a frame without permission).
 */
function copyWithSelection(text: string, button: HTMLElement) {
  const field = document.createElement("textarea");
  field.value = text;
  field.readOnly = true;
  field.setAttribute("aria-hidden", "true");
  field.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
  // Beside the button, not in the body: a dialog's focus trap would take the
  // selection away from anything outside it.
  (button.parentElement ?? document.body).append(field);
  field.select();
  field.setSelectionRange(0, text.length);
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    button.focus({ preventScroll: true });
  }
}

/** Two sheets that slide into one and give way to a tick that draws itself. */
function CopyGlyph({ state }: { state: CopyState }) {
  const sheet = cn(
    "origin-center transition-[opacity,scale,translate] duration-200 ease-out motion-reduce:transition-opacity",
    state !== "idle" && "scale-50 opacity-0"
  );
  // The offset hides the line; the opacity hides the dot its round cap leaves.
  const line = (shown: boolean) =>
    cn(
      "[stroke-dasharray:1] ease-out motion-reduce:transition-opacity",
      shown
        ? "opacity-100 transition-[stroke-dashoffset,opacity] delay-75 duration-300 [stroke-dashoffset:0]"
        : "opacity-0 transition-opacity duration-150 [stroke-dashoffset:1]"
    );

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M15.5 5.5A2.5 2.5 0 0 0 13 3H5.5A2.5 2.5 0 0 0 3 5.5V13a2.5 2.5 0 0 0 2.5 2.5"
        className={cn(sheet, state !== "idle" && "translate-x-[3px] translate-y-[3px]")}
      />
      <rect
        x="8.5"
        y="8.5"
        width="12.5"
        height="12.5"
        rx="2.5"
        className={cn(sheet, state !== "idle" && "-translate-x-[3px] -translate-y-[3px]")}
      />
      <path d="M5 12.8 9.6 17.5 19 7" pathLength={1} className={line(state === "copied")} />
      <path d="M7 7 17 17M17 7 7 17" pathLength={1} className={line(state === "failed")} />
    </svg>
  );
}

/**
 * A button that puts text on the clipboard and shows that it worked.
 *
 * Icon-only by default, named by `label`; pass children for a visible text,
 * which turns into `copiedLabel` for a moment without changing the width.
 * The result is announced politely, and the name of the button never changes.
 * Where the Clipboard API is not available it copies through a hidden text
 * field; if that fails too, the icon turns into a cross and says so. Under
 * reduced motion the icons cross-fade in place.
 */
const CopyButton = React.forwardRef<HTMLButtonElement, CopyButtonProps>(
  (
    {
      className,
      children,
      value,
      label = "Copy",
      copiedLabel = "Copied",
      failedLabel = "Could not copy",
      onCopy,
      onClick,
      variant = "ghost",
      size = "default",
      type = "button",
      ...props
    },
    ref
  ) => {
    const [result, setResult] = React.useState<{ ok: boolean; count: number } | null>(null);
    const state: CopyState = result === null ? "idle" : result.ok ? "copied" : "failed";
    const iconOnly = children === undefined || children === null;

    // Every copy is a new object, so copying again starts the wait over.
    React.useEffect(() => {
      if (!result) return;
      const timer = setTimeout(() => setResult(null), HOLD * 1000);
      return () => clearTimeout(timer);
    }, [result]);

    const copy = async (event: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (event.defaultPrevented) return;
      const button = event.currentTarget;
      const text = typeof value === "function" ? value() : value;
      let ok = true;
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        ok = copyWithSelection(text, button);
      }
      setResult((previous) => ({ ok, count: (previous?.count ?? 0) + 1 }));
      if (ok) onCopy?.(text);
    };

    return (
      <>
        <button
          ref={ref}
          type={type}
          data-slot="copy-button"
          data-state={state}
          aria-label={iconOnly ? label : undefined}
          className={cn(
            buttonVariants({ variant, size: iconOnly ? "icon" : size }),
            iconOnly && size === "sm" && "size-8",
            iconOnly && size === "lg" && "size-10",
            className
          )}
          onClick={copy}
          {...props}
        >
          <CopyGlyph state={state} />
          {iconOnly ? null : (
            // Both texts share one cell, so the button is as wide as the longer.
            <span className="grid text-start *:col-start-1 *:row-start-1 *:transition-opacity *:duration-200">
              <span className={cn(state === "copied" && "opacity-0")}>{children}</span>
              <span aria-hidden="true" className={cn(state !== "copied" && "opacity-0")}>
                {copiedLabel}
              </span>
            </span>
          )}
        </button>
        {/* A sibling: live regions inside a button are not announced reliably. */}
        <span role="status" className="sr-only">
          {result ? <span key={result.count}>{result.ok ? copiedLabel : failedLabel}</span> : null}
        </span>
      </>
    );
  }
);
CopyButton.displayName = "CopyButton";

export { CopyButton };
