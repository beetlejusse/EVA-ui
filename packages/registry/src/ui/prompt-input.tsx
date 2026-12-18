"use client";

import { ArrowUp02Icon, Cancel01Icon, File01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** What the assistant is doing: nothing, about to answer, or answering. */
export type PromptInputStatus = "idle" | "submitted" | "streaming";

type PromptInputLayout = "stacked" | "inline";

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

interface PromptInputContextValue {
  /** The text in the field. */
  value: string;
  setValue: (value: string) => void;
  status: PromptInputStatus;
  layout: PromptInputLayout;
  /** There is something to send and the assistant is idle. */
  canSubmit: boolean;
  onStop: (() => void) | undefined;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
}

const PromptInputContext = React.createContext<PromptInputContextValue | null>(null);

/**
 * Read and change the state of the surrounding `PromptInput`, to build custom
 * controls such as a character counter or a dictation button.
 */
function usePromptInput() {
  const context = React.useContext(PromptInputContext);
  if (!context) {
    throw new Error("usePromptInput must be used within a <PromptInput />");
  }
  return context;
}

/** Elements that take a press themselves. Anywhere else, it focuses the text. */
const INTERACTIVE =
  "a, button, input, label, select, textarea, [contenteditable], [role=button], [tabindex]";

export interface PromptInputProps
  extends Omit<React.FormHTMLAttributes<HTMLFormElement>, "defaultValue" | "onSubmit"> {
  /** The text (controlled). */
  value?: string;
  /** The initial text (uncontrolled). */
  defaultValue?: string;
  /** Called with the new text on every edit, and with an empty string after sending. */
  onValueChange?: (value: string) => void;
  /** Called with the text when it is sent. Blank text is not sent unless `allowEmpty` is set. */
  onSubmit?: (value: string) => void;
  /** What the assistant is doing. Until it is idle again, the submit button stops it. */
  status?: PromptInputStatus;
  /** Called by the stop button. */
  onStop?: () => void;
  /** Empty the field after sending. */
  clearOnSubmit?: boolean;
  /** Allow sending without text, for example when there are attachments. */
  allowEmpty?: boolean;
  /** Put the actions on their own row under the text, or beside it. */
  layout?: PromptInputLayout;
  /** Disable the text and every control inside. */
  disabled?: boolean;
}

/**
 * The composer of a chat: a text field that grows with its content, with
 * slots for attachments and actions, and a button that sends or stops.
 *
 * A native `<form>`, so validation, `name` on the textarea, and a reset all
 * work. Pressing anywhere on the surface focuses the text, and the surface
 * shows the focus ring for it. The draft stays editable while the assistant
 * is busy, but cannot be sent until `status` is `"idle"` again.
 */
const PromptInput = React.forwardRef<HTMLFormElement, PromptInputProps>(
  (
    {
      value: valueProp,
      defaultValue = "",
      onValueChange,
      onSubmit,
      status = "idle",
      onStop,
      clearOnSubmit = true,
      allowEmpty = false,
      layout = "stacked",
      disabled = false,
      className,
      children,
      onMouseDown,
      onReset,
      ...props
    },
    ref
  ) => {
    const [value, setValue] = useControllableState(valueProp, defaultValue, onValueChange);
    const textareaRef = React.useRef<HTMLTextAreaElement>(null);
    const canSubmit = !disabled && status === "idle" && (allowEmpty || value.trim() !== "");

    const context = React.useMemo(
      () => ({ value, setValue, status, layout, canSubmit, onStop, textareaRef }),
      [value, setValue, status, layout, canSubmit, onStop]
    );

    return (
      <PromptInputContext.Provider value={context}>
        <form
          ref={ref}
          data-slot="prompt-input"
          data-layout={layout}
          data-status={status}
          data-disabled={disabled ? "" : undefined}
          className={cn(
            "w-full min-w-0 cursor-text rounded-2xl border border-input bg-card p-2 text-card-foreground shadow-sm transition-[border-color,box-shadow]",
            "has-[textarea:focus-visible]:border-ring has-[textarea:focus-visible]:ring-[3px] has-[textarea:focus-visible]:ring-ring/50",
            "data-[disabled]:cursor-not-allowed data-[disabled]:bg-muted/50 data-[disabled]:shadow-none",
            className
          )}
          onSubmit={(event) => {
            event.preventDefault();
            if (!canSubmit) return;
            onSubmit?.(value);
            if (clearOnSubmit) setValue("");
          }}
          onReset={(event) => {
            onReset?.(event);
            if (!event.defaultPrevented) setValue(defaultValue);
          }}
          onMouseDown={(event) => {
            onMouseDown?.(event);
            const target = event.target as Element;
            if (event.defaultPrevented || event.button !== 0 || disabled) return;
            // Presses inside a menu opened from an action bubble here through React.
            if (!event.currentTarget.contains(target) || target.closest(INTERACTIVE)) return;
            event.preventDefault();
            const field = textareaRef.current;
            if (!field || document.activeElement === field) return;
            field.focus();
            field.setSelectionRange(field.value.length, field.value.length);
          }}
          {...props}
        >
          <fieldset
            role="presentation"
            disabled={disabled}
            className={cn(
              "grid min-w-0 items-center",
              layout === "stacked"
                ? "grid-cols-[minmax(0,1fr)_auto] gap-y-1"
                : "grid-cols-[auto_minmax(0,1fr)_auto]"
            )}
          >
            {children}
          </fieldset>
        </form>
      </PromptInputContext.Provider>
    );
  }
);
PromptInput.displayName = "PromptInput";

export interface PromptInputTextareaProps
  extends Omit<
    React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    "value" | "defaultValue" | "rows"
  > {
  /** Lines shown while the text is short. */
  minRows?: number;
  /** Lines the field grows to before it scrolls. */
  maxRows?: number;
  /** Send with Enter. When off, Enter breaks the line and Ctrl or Cmd with Enter sends. */
  submitOnEnter?: boolean;
}

/**
 * The text of the composer. It is named "Message" unless you pass an
 * `aria-label` or point a `<label>` at its `id`.
 *
 * Enter sends and Shift with Enter breaks the line. An Enter that confirms an
 * input method composition (Japanese, Chinese, Korean) never sends. Text is
 * 16px on small screens so iOS does not zoom the page on focus.
 */
const PromptInputTextarea = React.forwardRef<HTMLTextAreaElement, PromptInputTextareaProps>(
  (
    {
      className,
      style,
      minRows = 1,
      maxRows = 8,
      submitOnEnter = true,
      onChange,
      onKeyDown,
      ...props
    },
    ref
  ) => {
    const { value, setValue, layout, textareaRef } = usePromptInput();
    React.useImperativeHandle(ref, () => textareaRef.current as HTMLTextAreaElement);

    // biome-ignore lint/correctness/useExhaustiveDependencies: the height follows the text
    React.useLayoutEffect(() => {
      const node = textareaRef.current;
      // Only for browsers that cannot size the field to its content in CSS.
      if (!node || CSS.supports("field-sizing", "content")) return;
      node.style.height = "auto";
      node.style.height = `${node.scrollHeight}px`;
    }, [value, textareaRef]);

    return (
      <textarea
        ref={textareaRef}
        data-slot="prompt-input-textarea"
        aria-label={props.id || props["aria-labelledby"] ? undefined : "Message"}
        enterKeyHint={submitOnEnter ? "send" : "enter"}
        className={cn(
          "field-sizing-content block w-full min-w-0 resize-none scroll-py-1.5 overflow-y-auto overscroll-contain bg-transparent px-2 py-1.5 text-base leading-6 outline-none md:text-sm md:leading-6",
          "min-h-[calc(var(--prompt-min-rows)*1lh+0.75rem)] max-h-[calc(var(--prompt-max-rows)*1lh+0.75rem)]",
          // Lines that scroll past the edges fade inside the padding.
          "[mask-image:linear-gradient(transparent,black_0.5rem,black_calc(100%-0.5rem),transparent)]",
          "selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
          "row-start-2",
          layout === "stacked" ? "col-span-full" : "col-start-2",
          className
        )}
        style={
          {
            "--prompt-min-rows": minRows,
            "--prompt-max-rows": Math.max(minRows, maxRows),
            ...style,
          } as React.CSSProperties
        }
        {...props}
        value={value}
        onChange={(event) => {
          onChange?.(event);
          if (!event.defaultPrevented) setValue(event.target.value);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || event.key !== "Enter") return;
          // Safari reports the Enter that ends a composition after the fact,
          // recognizable only by its key code.
          if (event.nativeEvent.isComposing || event.keyCode === 229) return;
          const sends = submitOnEnter || event.metaKey || event.ctrlKey;
          if (!sends || event.shiftKey || event.altKey) return;
          event.preventDefault();
          if (!event.repeat) event.currentTarget.form?.requestSubmit();
        }}
      />
    );
  }
);
PromptInputTextarea.displayName = "PromptInputTextarea";

export interface PromptInputActionsProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Which end of the composer they sit at. */
  side?: "start" | "end";
}

/**
 * A group of buttons, toggles, or menus. Use one for each end: what adds to
 * the message at the start, what sends it at the end. When the composer grows
 * in the inline layout they stay beside the last line.
 */
const PromptInputActions = React.forwardRef<HTMLDivElement, PromptInputActionsProps>(
  ({ className, side = "end", ...props }, ref) => {
    const { layout } = usePromptInput();
    const stacked = layout === "stacked";
    return (
      <div
        ref={ref}
        data-slot="prompt-input-actions"
        data-side={side}
        className={cn(
          "flex min-h-9 min-w-0 flex-wrap items-center gap-1",
          stacked ? "row-start-3" : "row-start-2 self-end",
          side === "start" ? "col-start-1" : stacked ? "col-start-2" : "col-start-3",
          className
        )}
        {...props}
      />
    );
  }
);
PromptInputActions.displayName = "PromptInputActions";

export interface PromptInputSubmitProps extends Omit<ButtonProps, "asChild" | "type"> {
  /** Accessible name while the assistant is idle. */
  label?: string;
  /** Accessible name while it is busy. */
  stopLabel?: string;
}

/**
 * Sends the message, and turns into a stop button while the assistant is
 * busy: with a turning ring until the answer starts, then a plain square.
 * `children` replace the arrow.
 *
 * It stays focusable when there is nothing to send, so keyboard focus is not
 * lost each time the field is emptied.
 */
const PromptInputSubmit = React.forwardRef<HTMLButtonElement, PromptInputSubmitProps>(
  (
    { className, children, label = "Send message", stopLabel = "Stop response", onClick, ...props },
    ref
  ) => {
    const { status, canSubmit, onStop } = usePromptInput();
    const busy = status !== "idle";
    const inert = busy ? !onStop : !canSubmit;
    const glyph =
      "absolute inset-0 grid place-items-center transition-[opacity,scale] duration-200 ease-out motion-reduce:transition-opacity";

    return (
      <Button
        ref={ref}
        type={busy ? "button" : "submit"}
        size="icon"
        data-slot="prompt-input-submit"
        data-status={status}
        aria-label={busy ? stopLabel : label}
        aria-disabled={inert || undefined}
        className={cn(
          "relative size-8 rounded-full",
          "aria-disabled:cursor-default aria-disabled:bg-foreground/8 aria-disabled:text-muted-foreground aria-disabled:shadow-none aria-disabled:hover:bg-foreground/8 aria-disabled:active:translate-y-0",
          className
        )}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented || !busy) return;
          // Without this, stopping would submit: by the time the browser acts
          // on the click, the button can already be a submit button again.
          event.preventDefault();
          // The second press of a double click on "send" is not a "stop".
          if (event.detail < 2) onStop?.();
        }}
        {...props}
      >
        <span aria-hidden="true" className={cn(glyph, busy && "scale-50 opacity-0")}>
          {children ?? <HugeiconsIcon icon={ArrowUp02Icon} strokeWidth={2.5} />}
        </span>
        <span aria-hidden="true" className={cn(glyph, !busy && "scale-50 opacity-0")}>
          <span className="size-2.5 rounded-[3px] bg-current" />
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-[3px] rounded-full border-[1.5px] border-current/25 border-t-current transition-opacity duration-200",
            status === "submitted" ? "animate-spin motion-reduce:animate-none" : "opacity-0"
          )}
        />
      </Button>
    );
  }
);
PromptInputSubmit.displayName = "PromptInputSubmit";

/** The row of attachments above the text. Takes no space while it is empty. */
const PromptInputAttachments = React.forwardRef<
  HTMLUListElement,
  React.HTMLAttributes<HTMLUListElement>
>(({ className, ...props }, ref) => (
  <ul
    ref={ref}
    data-slot="prompt-input-attachments"
    aria-label="Attachments"
    className={cn("col-span-full row-start-1 flex flex-wrap gap-2 p-1 empty:hidden", className)}
    {...props}
  />
));
PromptInputAttachments.displayName = "PromptInputAttachments";

export interface PromptInputAttachmentProps extends React.LiHTMLAttributes<HTMLLIElement> {
  /** Name of the file. Long names are cut with an ellipsis. */
  name: string;
  /** A second line: the type, the size, or how far the upload is. */
  meta?: React.ReactNode;
  /** An icon or a thumbnail. Defaults to a document icon. */
  media?: React.ReactNode;
  /** Adds a remove button. Focus moves back to the text when it is pressed. */
  onRemove?: () => void;
}

/** One attached file. */
const PromptInputAttachment = React.forwardRef<HTMLLIElement, PromptInputAttachmentProps>(
  ({ className, name, meta, media, onRemove, ...props }, ref) => {
    const { textareaRef } = usePromptInput();
    return (
      <li
        ref={ref}
        data-slot="prompt-input-attachment"
        className={cn(
          "fade-in-0 zoom-in-95 flex max-w-56 animate-in cursor-default items-center gap-2.5 rounded-xl border bg-background p-1.5 duration-200 motion-reduce:zoom-in-100",
          className
        )}
        {...props}
      >
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-muted text-muted-foreground [&_img]:size-full [&_img]:object-cover [&_svg:not([class*='size-'])]:size-4"
        >
          {media ?? <HugeiconsIcon icon={File01Icon} strokeWidth={2} />}
        </span>
        <span className={cn("grid min-w-0 flex-1 leading-tight", !onRemove && "pe-1.5")}>
          <span className="truncate font-medium text-sm">{name}</span>
          {meta ? <span className="truncate text-muted-foreground text-xs">{meta}</span> : null}
        </span>
        {onRemove ? (
          <button
            type="button"
            aria-label={`Remove ${name}`}
            className="grid size-6 shrink-0 place-items-center self-start rounded-full text-muted-foreground outline-none transition-[color,background-color,box-shadow] hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
            onClick={() => {
              onRemove();
              textareaRef.current?.focus();
            }}
          >
            <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} className="size-3.5" />
          </button>
        ) : null}
      </li>
    );
  }
);
PromptInputAttachment.displayName = "PromptInputAttachment";

export {
  PromptInput,
  PromptInputActions,
  PromptInputAttachment,
  PromptInputAttachments,
  PromptInputSubmit,
  PromptInputTextarea,
  usePromptInput,
};
