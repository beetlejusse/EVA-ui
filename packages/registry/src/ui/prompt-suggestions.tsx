"use client";

import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { cn } from "@/lib/utils";

type PromptSuggestionsLayout = "wrap" | "scroll" | "list";

interface PromptSuggestionsContextValue {
  layout: PromptSuggestionsLayout;
  onSelect: ((prompt: string) => void) | undefined;
}

const PromptSuggestionsContext = React.createContext<PromptSuggestionsContextValue>({
  layout: "wrap",
  onSelect: undefined,
});

/**
 * One row that scrolls sideways. Its ends fade only where there is more to
 * see: two masks, one per edge, that the scroll position slides in and out of
 * view. Without scroll-driven animations, or when everything fits, both masks
 * rest outside and nothing fades.
 */
const scroller = [
  "overflow-x-auto overscroll-x-contain scroll-px-10 motion-safe:scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
  // Room for focus rings, which the scroll container would cut off.
  "-mx-1 w-[calc(100%+0.5rem)] px-1 py-1",
  "[--suggestions-fade:2.5rem] [mask-composite:intersect] [mask-repeat:no-repeat] [mask-size:calc(100%+var(--suggestions-fade))_100%]",
  "[mask-image:linear-gradient(to_right,transparent,black_var(--suggestions-fade)),linear-gradient(to_left,transparent,black_var(--suggestions-fade))]",
  "[mask-position:calc(var(--suggestions-fade)*-1)_0,0_0]",
  "supports-[animation-timeline:scroll()]:animate-[prompt-suggestions-fade_linear_both] rtl:[animation-direction:reverse]",
];

const layoutClasses: Record<PromptSuggestionsLayout, string> = {
  wrap: "flex flex-wrap gap-2",
  scroll: cn("flex gap-2", scroller),
  list: "grid gap-0.5",
};

export interface PromptSuggestionsProps
  extends Omit<React.HTMLAttributes<HTMLUListElement>, "onSelect"> {
  /** Chips that wrap, chips in one scrolling row, or a list of titles with hints. */
  layout?: PromptSuggestionsLayout;
  /** Called with the prompt of the suggestion that was picked. */
  onSelect?: (prompt: string) => void;
  /** Seconds between one suggestion and the next as they enter. */
  stagger?: number;
  /** Seconds before the first one enters. */
  delay?: number;
}

/**
 * Starter prompts for an empty conversation, or follow-ups after an answer.
 *
 * A native list of buttons, each with its own tab stop; give it an
 * `aria-label` that says what they are for. The entrance is CSS and plays
 * from the first paint. Under reduced motion the suggestions fade in without
 * moving.
 */
const PromptSuggestions = React.forwardRef<HTMLUListElement, PromptSuggestionsProps>(
  (
    {
      className,
      style,
      children,
      layout = "wrap",
      onSelect,
      stagger = 0.05,
      delay = 0,
      "aria-label": ariaLabel = "Suggestions",
      ...props
    },
    ref
  ) => {
    const context = React.useMemo(() => ({ layout, onSelect }), [layout, onSelect]);
    return (
      <PromptSuggestionsContext.Provider value={context}>
        <ul
          ref={ref}
          data-slot="prompt-suggestions"
          data-layout={layout}
          aria-label={ariaLabel}
          className={cn("w-full min-w-0", layoutClasses[layout], className)}
          style={{
            ...(layout === "scroll" && { animationTimeline: "scroll(self inline)" }),
            ...style,
          }}
          {...props}
        >
          {React.Children.toArray(children).map((child, index) => (
            <li
              key={React.isValidElement(child) ? child.key : index}
              className={cn(
                "animate-[prompt-suggestions-enter_0.5s_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-[prompt-suggestions-appear_0.4s_ease-out_both]",
                layout === "list" ? "min-w-0" : "max-w-full shrink-0"
              )}
              style={{ animationDelay: `${delay + index * stagger}s` }}
            >
              {child}
            </li>
          ))}
        </ul>
      </PromptSuggestionsContext.Provider>
    );
  }
);
PromptSuggestions.displayName = "PromptSuggestions";

export interface PromptSuggestionProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value"> {
  /** The prompt passed to `onSelect`. Defaults to the visible text. */
  value?: string;
  /** Icon before the text. */
  icon?: React.ReactNode;
  /** A second line that says what the prompt does. Shown in the list layout. */
  hint?: React.ReactNode;
}

/** One starter prompt: a short title as `children`, and the full prompt as `value`. */
const PromptSuggestion = React.forwardRef<HTMLButtonElement, PromptSuggestionProps>(
  ({ className, children, value, icon, hint, onClick, onFocus, ...props }, ref) => {
    const { layout, onSelect } = React.useContext(PromptSuggestionsContext);
    const titleRef = React.useRef<HTMLSpanElement>(null);
    const list = layout === "list";

    return (
      <button
        ref={ref}
        type="button"
        data-slot="prompt-suggestion"
        className={cn(
          "group/suggestion flex items-center text-start text-sm outline-none transition-[color,background-color,border-color,box-shadow,translate] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
          "[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
          list
            ? "w-full gap-3.5 rounded-lg p-2.5 hover:bg-accent/60"
            : "h-9 max-w-full gap-2 whitespace-nowrap rounded-full border bg-background px-3.5 shadow-xs hover:bg-accent hover:text-accent-foreground active:translate-y-px",
          className
        )}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          onSelect?.(value ?? titleRef.current?.textContent ?? "");
        }}
        onFocus={(event) => {
          onFocus?.(event);
          // Browsers leave a chip that is only half visible where it is.
          if (layout === "scroll" && event.currentTarget.matches(":focus-visible")) {
            event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
          }
        }}
        {...props}
      >
        {icon ? (
          <span
            aria-hidden="true"
            className={cn(
              "shrink-0 text-muted-foreground transition-colors group-hover/suggestion:text-primary",
              list && "grid size-9 place-items-center rounded-md border bg-background shadow-xs"
            )}
          >
            {icon}
          </span>
        ) : null}
        {list ? (
          <span className="grid min-w-0 flex-1 gap-0.5">
            <span ref={titleRef} className="font-medium">
              {children}
            </span>
            {hint ? <span className="text-muted-foreground">{hint}</span> : null}
          </span>
        ) : (
          <span ref={titleRef} className="truncate">
            {children}
          </span>
        )}
        {list ? (
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            strokeWidth={2}
            aria-hidden="true"
            className="-translate-x-1 rtl:-scale-x-100 text-muted-foreground opacity-0 transition-[opacity,translate] duration-200 group-hover/suggestion:translate-x-0 group-hover/suggestion:opacity-100 group-focus-visible/suggestion:translate-x-0 group-focus-visible/suggestion:opacity-100 rtl:translate-x-1 rtl:group-focus-visible/suggestion:translate-x-0 rtl:group-hover/suggestion:translate-x-0"
          />
        ) : null}
      </button>
    );
  }
);
PromptSuggestion.displayName = "PromptSuggestion";

export { PromptSuggestion, PromptSuggestions };
