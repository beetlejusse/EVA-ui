"use client";

import * as React from "react";

import { type ButtonProps, buttonVariants } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

/** Seconds the pending state lasts at least, so a fast answer does not flicker. */
const MIN_PENDING = 0.4;

export type AsyncButtonState = "idle" | "pending" | "success" | "error";

export interface AsyncButtonProps extends Omit<ButtonProps, "asChild" | "onClick"> {
  /**
   * The action. When it returns a promise, the button follows it. A rejection
   * shows the error state and goes no further, so report it inside the action.
   */
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => unknown;
  /** Drive the state yourself, for example from a mutation or a form library. */
  state?: AsyncButtonState;
  /** Label while the promise is pending. Without it the label stays, led by a spinner. */
  pendingLabel?: React.ReactNode;
  /** Label once the promise resolves. */
  successLabel?: React.ReactNode;
  /** Label once the promise rejects. */
  errorLabel?: React.ReactNode;
  /** Seconds before success or error gives way to the idle label. `Infinity` keeps it. */
  resetAfter?: number;
}

/** Where each state sits on the way from start to finish: labels move along it. */
const order: Record<AsyncButtonState, number> = { idle: 0, pending: 1, success: 2, error: 2 };

const isPromise = (value: unknown): value is PromiseLike<unknown> =>
  typeof (value as PromiseLike<unknown> | null | undefined)?.then === "function";

/**
 * Lets an element keep its natural width, and glides to the new one whenever
 * a render changes it.
 */
function useWidthGlide(ref: React.RefObject<HTMLElement | null>) {
  const width = React.useRef<number | undefined>(undefined);
  const glide = React.useRef<Animation | undefined>(undefined);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    // Follows the painted width, so a change in mid-glide starts from there.
    const observer = new ResizeObserver(() => {
      width.current = node.offsetWidth;
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);

  React.useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const from = width.current;
    glide.current?.cancel();
    const to = node.offsetWidth;
    width.current = to;
    if (from === undefined || Math.abs(from - to) < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    glide.current = node.animate(
      { width: [`${from}px`, `${to}px`] },
      { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );
  });
}

/** A line icon that draws itself when its state arrives. */
function Mark({ d, drawn }: { d: string; drawn: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d={d}
        pathLength={1}
        className={cn(
          "[stroke-dasharray:1_2]",
          drawn
            ? "transition-[stroke-dashoffset] delay-100 duration-300 ease-out [stroke-dashoffset:0] motion-reduce:transition-none"
            : "[stroke-dashoffset:1.01]"
        )}
      />
    </svg>
  );
}

/**
 * A button that tells you how its action went.
 *
 * Return a promise from `onClick` and it shows a spinner, then a tick that
 * draws itself or a cross with a single shake, then its own label again. The
 * width glides between labels. While pending it ignores clicks but keeps
 * keyboard focus (`aria-disabled`, not `disabled`), and it blocks a second
 * submit of its form. Each change is announced politely.
 *
 * Pass `state` to control it; the names match the status of most data
 * libraries. Under reduced motion the labels cross-fade in place, with no
 * shake and no glide.
 */
const AsyncButton = React.forwardRef<HTMLButtonElement, AsyncButtonProps>(
  (
    {
      className,
      children,
      onClick,
      state,
      pendingLabel,
      successLabel = "Done",
      errorLabel = "Failed",
      resetAfter = 2,
      variant,
      size,
      type = "button",
      ...props
    },
    ref
  ) => {
    const buttonRef = React.useRef<HTMLButtonElement>(null);
    React.useImperativeHandle(ref, () => buttonRef.current as HTMLButtonElement);
    useWidthGlide(buttonRef);

    const [inner, setInner] = React.useState<AsyncButtonState>("idle");
    const current = state ?? inner;

    // A result that arrives after the button is gone is dropped.
    const run = React.useRef(0);
    React.useEffect(
      () => () => {
        run.current += 1;
      },
      []
    );

    React.useEffect(() => {
      if (order[inner] < 2 || !Number.isFinite(resetAfter)) return;
      const timer = setTimeout(() => setInner("idle"), resetAfter * 1000);
      return () => clearTimeout(timer);
    }, [inner, resetAfter]);

    const handleClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
      if (current === "pending") {
        event.preventDefault();
        return;
      }
      const action = onClick?.(event);
      if (state !== undefined || !isPromise(action)) return;

      run.current += 1;
      const id = run.current;
      const started = performance.now();
      setInner("pending");
      let outcome: AsyncButtonState = "success";
      try {
        await action;
      } catch {
        outcome = "error";
      }
      const early = MIN_PENDING * 1000 - (performance.now() - started);
      if (early > 0) await new Promise((resolve) => setTimeout(resolve, early));
      if (run.current === id) setInner(outcome);
    };

    const label = (content: React.ReactNode) =>
      size === "icon" ? <span className="sr-only">{content}</span> : content;

    const faces: [AsyncButtonState, React.ReactNode][] = [
      ["idle", children],
      [
        "pending",
        <React.Fragment key="pending">
          <Spinner aria-hidden="true" />
          {pendingLabel === undefined ? (size === "icon" ? null : children) : label(pendingLabel)}
        </React.Fragment>,
      ],
      [
        "success",
        <React.Fragment key="success">
          <Mark d="M5 12.8 9.6 17.5 19 7" drawn={current === "success"} />
          {label(successLabel)}
        </React.Fragment>,
      ],
      [
        "error",
        <React.Fragment key="error">
          <Mark d="M7 7 17 17M17 7 7 17" drawn={current === "error"} />
          {label(errorLabel)}
        </React.Fragment>,
      ],
    ];

    const announcement = {
      idle: null,
      pending: pendingLabel,
      success: successLabel,
      error: errorLabel,
    };

    return (
      <>
        <button
          ref={buttonRef}
          type={type}
          data-slot="async-button"
          data-state={current}
          aria-disabled={current === "pending" ? true : undefined}
          className={cn(
            buttonVariants({ variant, size }),
            "relative overflow-hidden aria-disabled:cursor-default",
            "motion-safe:data-[state=error]:animate-[async-button-shake_0.45s_ease-in-out]",
            "data-[state=error]:ring-[3px] data-[state=error]:ring-destructive/35",
            className
          )}
          onClick={handleClick}
          {...props}
        >
          {/* Every label stays mounted; only the current one takes up space. */}
          {faces.map(([name, content]) => (
            <span
              key={name}
              aria-hidden={name === current ? undefined : true}
              className={cn(
                "flex shrink-0 items-center justify-center gap-[inherit] transition-[opacity,translate,visibility] ease-out",
                size !== "icon" && "[&>svg:first-child]:-ms-1",
                name === "pending" &&
                  pendingLabel === undefined &&
                  "[&>svg:not([data-slot=spinner])]:hidden",
                // The old label leaves before the new one arrives.
                name === current
                  ? "delay-75 duration-200"
                  : "invisible absolute inset-0 opacity-0 duration-100",
                order[name] < order[current] && "motion-safe:-translate-y-2.5",
                order[name] > order[current] && "motion-safe:translate-y-2.5"
              )}
            >
              {content}
            </span>
          ))}
        </button>
        {/* A sibling: live regions inside a button are not announced reliably. */}
        <span role="status" className="sr-only">
          {announcement[current]}
        </span>
      </>
    );
  }
);
AsyncButton.displayName = "AsyncButton";

export { AsyncButton };
