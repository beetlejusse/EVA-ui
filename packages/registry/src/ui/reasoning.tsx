"use client";

import { ArrowDown01Icon, BrainIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { TextShimmer } from "@/components/ui/text-shimmer";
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

/** Seconds between the start and the end of `streaming`, once it has ended. */
function useElapsed(streaming: boolean) {
  const [elapsed, setElapsed] = React.useState<number>();
  const startedAt = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (streaming) {
      startedAt.current = performance.now();
    } else if (startedAt.current !== null) {
      setElapsed((performance.now() - startedAt.current) / 1000);
      startedAt.current = null;
    }
  }, [streaming]);
  return elapsed;
}

function describeDuration(seconds: number | undefined) {
  if (seconds === undefined) return "Thought process";
  const total = Math.round(seconds);
  if (total < 1) return "Thought for a moment";
  const plural = (count: number, unit: string) => `${count} ${unit}${count === 1 ? "" : "s"}`;
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  const parts = [minutes > 0 && plural(minutes, "minute"), rest > 0 && plural(rest, "second")];
  return `Thought for ${parts.filter(Boolean).join(" ")}`;
}

interface ReasoningContextValue {
  open: boolean;
  toggle: () => void;
  streaming: boolean;
  /** "Thinking", or how long it took. */
  label: string;
  contentId: string;
}

const ReasoningContext = React.createContext<ReasoningContextValue | null>(null);

function useReasoning() {
  const context = React.useContext(ReasoningContext);
  if (!context) {
    throw new Error("The parts of Reasoning must be used within a <Reasoning />");
  }
  return context;
}

export interface ReasoningProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The trace is still being written. It opens when this starts, and closes after it ends. */
  streaming?: boolean;
  /** Seconds spent thinking. When left out, the time between start and end is measured. */
  duration?: number;
  /** Whether the trace is visible (controlled). */
  open?: boolean;
  /** Whether it starts visible (uncontrolled). Defaults to `streaming`. */
  defaultOpen?: boolean;
  /** Called when the reader opens or closes it, and when it does so by itself. */
  onOpenChange?: (open: boolean) => void;
  /** Seconds the trace stays visible after it ends. */
  closeDelay?: number;
}

/**
 * What the assistant was thinking, folded away once it has an answer.
 *
 * The trace opens by itself while it is written and closes shortly after, but
 * the reader has the last word: once they open or close it by hand, it stays
 * that way until the next trace starts. It also stays open while keyboard
 * focus is inside. The start and the end are announced to screen readers; the
 * trace itself is not.
 */
const Reasoning = React.forwardRef<HTMLDivElement, ReasoningProps>(
  (
    {
      className,
      children,
      streaming = false,
      duration,
      open: openProp,
      defaultOpen,
      onOpenChange,
      closeDelay = 1,
      ...props
    },
    ref
  ) => {
    const [open, setOpen] = useControllableState(openProp, defaultOpen ?? streaming, onOpenChange);
    const elapsed = useElapsed(streaming);
    const contentId = React.useId();

    const touched = React.useRef(false);
    const latest = React.useRef({ setOpen, closeDelay });
    React.useEffect(() => {
      latest.current = { setOpen, closeDelay };
    });

    const wasStreaming = React.useRef(streaming);
    React.useEffect(() => {
      if (streaming === wasStreaming.current) return;
      wasStreaming.current = streaming;
      if (streaming) {
        touched.current = false;
        latest.current.setOpen(true);
        return;
      }
      const timer = setTimeout(() => {
        const content = document.getElementById(contentId);
        if (touched.current || content?.contains(document.activeElement)) return;
        latest.current.setOpen(false);
      }, latest.current.closeDelay * 1000);
      return () => clearTimeout(timer);
    }, [streaming, contentId]);

    const label = streaming ? "Thinking" : describeDuration(duration ?? elapsed);
    const context = React.useMemo(
      () => ({
        open,
        toggle: () => {
          touched.current = true;
          setOpen(!open);
        },
        streaming,
        label,
        contentId,
      }),
      [open, setOpen, streaming, label, contentId]
    );

    return (
      <ReasoningContext.Provider value={context}>
        <div
          ref={ref}
          data-slot="reasoning"
          data-state={open ? "open" : "closed"}
          data-streaming={streaming ? "" : undefined}
          className={cn("w-full min-w-0 text-sm", className)}
          {...props}
        >
          <span role="status" className="sr-only">
            {streaming || elapsed !== undefined ? label : null}
          </span>
          {children}
        </div>
      </ReasoningContext.Provider>
    );
  }
);
Reasoning.displayName = "Reasoning";

export interface ReasoningTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Icon before the label. Pass `null` for none. */
  icon?: React.ReactNode;
}

/**
 * The line that opens and closes the trace. It shimmers "Thinking" while the
 * trace is written and then says how long it took. `children` replace the
 * wording.
 */
const ReasoningTrigger = React.forwardRef<HTMLButtonElement, ReasoningTriggerProps>(
  ({ className, children, icon, onClick, ...props }, ref) => {
    const { open, toggle, streaming, label, contentId } = useReasoning();
    return (
      <button
        ref={ref}
        type="button"
        data-slot="reasoning-trigger"
        aria-expanded={open}
        aria-controls={contentId}
        className={cn(
          "-mx-1 flex h-6 w-fit max-w-full items-center gap-2 rounded-sm px-1 text-muted-foreground outline-none transition-[color,box-shadow] hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
          "[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
          className
        )}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) toggle();
        }}
        {...props}
      >
        {icon === undefined ? (
          <HugeiconsIcon icon={BrainIcon} strokeWidth={2} aria-hidden="true" />
        ) : (
          icon
        )}
        {streaming ? (
          <TextShimmer className="truncate">{children ?? label}</TextShimmer>
        ) : (
          <span className="fade-in-0 animate-in truncate duration-300">{children ?? label}</span>
        )}
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          strokeWidth={2}
          aria-hidden="true"
          className={cn(
            "size-3.5 opacity-60 transition-transform duration-300 ease-out motion-reduce:transition-none",
            open && "rotate-180"
          )}
        />
      </button>
    );
  }
);
ReasoningTrigger.displayName = "ReasoningTrigger";

/**
 * The trace: text, paragraphs, or a list of steps, set quietly beside a
 * hairline. Opening and closing animates the height, also while the trace is
 * still growing. Under reduced motion it only fades. Closed, it is out of the
 * tab order and hidden from assistive tech, but stays in the page.
 */
const ReasoningContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => {
    const { open, contentId } = useReasoning();
    return (
      <div
        id={contentId}
        data-slot="reasoning-panel"
        data-state={open ? "open" : "closed"}
        className="grid grid-rows-[1fr] transition-[grid-template-rows,opacity,visibility] duration-300 ease-out data-[state=closed]:invisible data-[state=closed]:grid-rows-[0fr] data-[state=closed]:opacity-0 motion-reduce:transition-[opacity,visibility]"
      >
        <div className="min-h-0 overflow-hidden">
          <div
            ref={ref}
            data-slot="reasoning-content"
            className={cn(
              "ms-2 mt-2 whitespace-pre-line border-s py-0.5 ps-4 text-muted-foreground leading-6",
              "[:where(&>*+*)]:mt-2 [:where(&_:is(ul,ol))]:space-y-1 [:where(&_ol)]:list-decimal [:where(&_ol)]:ps-5 [:where(&_ul)]:list-disc [:where(&_ul)]:ps-5",
              className
            )}
            {...props}
          >
            {children}
          </div>
        </div>
      </div>
    );
  }
);
ReasoningContent.displayName = "ReasoningContent";

export { Reasoning, ReasoningContent, ReasoningTrigger };
