"use client";

import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";
import { flushSync } from "react-dom";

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

function splitOn(text: string, separators: string[]) {
  let parts = [text];
  for (const separator of separators) {
    parts = parts.flatMap((part) => part.split(separator));
  }
  return parts;
}

const DEFAULT_DELIMITERS = ["Enter", ","];
const NO_TAGS: string[] = [];
const REMOVE_SELECTOR = '[data-slot="tags-input-remove"]';

/** Why a tag was rejected: already present, over `max`, or refused by `validate`. */
export type TagsInputInvalidReason = "duplicate" | "max" | "invalid";

export interface TagsInputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "value" | "defaultValue" | "onChange" | "onInvalid" | "max" | "type"
  > {
  /** The tags (controlled). */
  value?: string[];
  /** The initial tags (uncontrolled). */
  defaultValue?: string[];
  /** Called with the new list whenever a tag is added or removed. */
  onValueChange?: (value: string[]) => void;
  /** Maximum number of tags. Further tags are rejected. */
  max?: number;
  /** Allow the same tag more than once. */
  allowDuplicates?: boolean;
  /** Keys that turn the typed text into a tag, as `KeyboardEvent.key` values. */
  delimiters?: string[];
  /** Return false to reject a tag. Receives the trimmed tag and the current tags. */
  validate?: (tag: string, tags: string[]) => boolean;
  /** Called for every rejected tag with the reason it was refused. */
  onInvalid?: (tag: string, reason: TagsInputInvalidReason) => void;
  /** Field name. Renders one hidden input per tag so the list submits with native forms. */
  name?: string;
  /** Turn the remaining text into a tag when focus leaves the field. */
  addOnBlur?: boolean;
  /** Split pasted text on the delimiters, new lines and tabs, and add each part. */
  addOnPaste?: boolean;
}

/**
 * A text field that collects a list of short values as removable chips.
 *
 * Type and press a delimiter (Enter or comma by default) to add a tag; text
 * is trimmed and empty tags are ignored. The field is a single tab stop:
 * Backspace in the empty input moves focus to the last tag and a second
 * press removes it, the Arrow keys move between tags (mirrored in RTL), Home
 * and End jump to the first tag and back to the input, and Delete, Backspace,
 * Enter or Space remove the focused tag. Each tag is focused through its
 * remove button, named "Remove" plus the tag, and a polite live region
 * announces additions, removals and rejections. The ref and native input
 * props go to the text input; `className` goes to the root.
 */
const TagsInput = React.forwardRef<HTMLInputElement, TagsInputProps>(
  (
    {
      value: valueProp,
      defaultValue,
      onValueChange,
      placeholder,
      max,
      allowDuplicates = false,
      delimiters = DEFAULT_DELIMITERS,
      validate,
      onInvalid,
      disabled = false,
      readOnly = false,
      name,
      form,
      addOnBlur = false,
      addOnPaste = true,
      className,
      onBlur,
      onKeyDown,
      onPaste,
      ...props
    },
    forwardedRef
  ) => {
    const [tags, setTags] = useControllableState<string[]>(
      valueProp,
      defaultValue ?? NO_TAGS,
      onValueChange
    );
    const [draft, setDraft] = React.useState("");
    const [rejected, setRejected] = React.useState(false);
    const [announcement, setAnnouncement] = React.useState("");

    const locked = disabled || readOnly;
    const characterDelimiters = delimiters.filter((delimiter) => delimiter.length === 1);

    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const inputRef = React.useRef<HTMLInputElement | null>(null);
    const setInputRef = React.useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef]
    );

    const initialTags = React.useRef(tags);
    useFormReset(inputRef, () => {
      setDraft("");
      setRejected(false);
      setTags(initialTags.current);
    });

    /** Stable keys that stay unique when duplicates are allowed. */
    const items = React.useMemo(() => {
      const seen = new Map<string, number>();
      return tags.map((tag) => {
        const count = seen.get(tag) ?? 0;
        seen.set(tag, count + 1);
        return { tag, key: `${tag}:${count}` };
      });
    }, [tags]);

    const focusTag = (index: number) => {
      const buttons = rootRef.current?.querySelectorAll<HTMLButtonElement>(REMOVE_SELECTOR);
      const target = buttons?.[index] ?? inputRef.current;
      target?.focus();
    };

    /** Add every valid candidate. Returns the ones that were rejected. */
    const addTags = (candidates: string[]) => {
      let next = tags;
      const added: string[] = [];
      const refused: string[] = [];
      let message = "";

      for (const candidate of candidates) {
        const tag = candidate.trim();
        if (tag === "") continue;
        let reason: TagsInputInvalidReason | null = null;
        if (max !== undefined && next.length >= max) reason = "max";
        else if (!allowDuplicates && next.includes(tag)) reason = "duplicate";
        else if (validate && !validate(tag, next)) reason = "invalid";

        if (reason === null) {
          next = [...next, tag];
          added.push(tag);
          continue;
        }
        refused.push(tag);
        onInvalid?.(tag, reason);
        if (message === "") {
          if (reason === "max") message = `Limit of ${max} tags reached.`;
          else if (reason === "duplicate") message = `${tag} is already added.`;
          else message = `${tag} is not a valid tag.`;
        }
      }

      if (added.length > 0) {
        setTags(next);
        message = `${added.join(", ")} added. ${message}`.trim();
      }
      if (message !== "") setAnnouncement(message);
      setRejected(refused.length > 0);
      return refused;
    };

    const commitDraft = () => {
      if (addTags([draft]).length === 0) setDraft("");
    };

    const removeAt = (index: number, focus: "input" | "previous" | "next") => {
      const removed = tags[index];
      if (removed === undefined || locked) return;
      const wasLast = index === tags.length - 1;
      flushSync(() => setTags(tags.filter((_, position) => position !== index)));
      setAnnouncement(`${removed} removed.`);
      setRejected(false);
      if (focus === "input" || wasLast) inputRef.current?.focus();
      else focusTag(focus === "next" ? index : Math.max(0, index - 1));
    };

    const handleTagKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
      const isRtl = getComputedStyle(event.currentTarget).direction === "rtl";
      const previousKey = isRtl ? "ArrowRight" : "ArrowLeft";
      const nextKey = isRtl ? "ArrowLeft" : "ArrowRight";

      if (event.key === previousKey) focusTag(Math.max(0, index - 1));
      else if (event.key === nextKey) focusTag(index + 1);
      else if (event.key === "Home") focusTag(0);
      else if (event.key === "End") inputRef.current?.focus();
      else if (event.key === "Backspace") removeAt(index, "previous");
      else if (event.key === "Delete") removeAt(index, "next");
      else return;
      event.preventDefault();
    };

    return (
      <div
        ref={rootRef}
        data-slot="tags-input"
        data-disabled={disabled ? "" : undefined}
        data-invalid={rejected ? "" : undefined}
        className={cn(
          "relative flex min-h-9 w-full min-w-0 cursor-text flex-wrap items-center gap-1.5 rounded-md border border-input bg-transparent px-2 py-1 shadow-xs transition-[color,box-shadow] dark:bg-input/30",
          "has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-[3px] has-[input:focus-visible]:ring-ring/50",
          "has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-destructive/20 data-[invalid]:border-destructive data-[invalid]:ring-destructive/20",
          "data-[disabled]:pointer-events-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
          className
        )}
        onMouseDown={(event) => {
          if (disabled || (event.target as Element).closest("button, input")) return;
          event.preventDefault();
          inputRef.current?.focus();
        }}
      >
        {items.map((item, index) => (
          <span
            key={item.key}
            data-slot="tags-input-tag"
            className="inline-flex h-6 max-w-full items-center gap-1 rounded-sm bg-secondary ps-2 pe-2 font-medium text-secondary-foreground text-xs transition-[box-shadow] has-[button]:pe-1 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50"
          >
            <span className="truncate">{item.tag}</span>
            {locked ? null : (
              <button
                type="button"
                tabIndex={-1}
                data-slot="tags-input-remove"
                aria-label={`Remove ${item.tag}`}
                onClick={(event) => removeAt(index, event.detail === 0 ? "next" : "input")}
                onKeyDown={(event) => handleTagKeyDown(event, index)}
                className="flex size-4 shrink-0 items-center justify-center rounded-sm opacity-60 outline-none transition-opacity hover:opacity-100 focus-visible:opacity-100 [&_svg]:pointer-events-none [&_svg]:size-3 [&_svg]:shrink-0"
              >
                <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2.5} aria-hidden="true" />
              </button>
            )}
          </span>
        ))}
        <input
          ref={setInputRef}
          type="text"
          autoComplete="off"
          autoCapitalize="none"
          data-slot="tags-input-field"
          disabled={disabled}
          readOnly={readOnly}
          form={form}
          placeholder={tags.length === 0 ? placeholder : undefined}
          className="min-w-20 flex-1 bg-transparent px-1 py-0.5 text-base outline-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed md:text-sm"
          {...props}
          value={draft}
          onChange={(event) => {
            const text = event.target.value;
            setRejected(false);
            if (locked || !characterDelimiters.some((delimiter) => text.includes(delimiter))) {
              setDraft(text);
              return;
            }
            const parts = splitOn(text, characterDelimiters);
            const rest = parts.pop() ?? "";
            const refused = addTags(parts);
            setDraft([...refused, rest.trimStart()].filter(Boolean).join(" "));
          }}
          onBlur={(event) => {
            const leavesField = !rootRef.current?.contains(event.relatedTarget);
            if (addOnBlur && !locked && leavesField && draft.trim() !== "") commitDraft();
            onBlur?.(event);
          }}
          onPaste={(event) => {
            onPaste?.(event);
            if (event.defaultPrevented || !addOnPaste || locked) return;
            const text = event.clipboardData.getData("text");
            const separators = [...characterDelimiters, "\n", "\r", "\t"];
            if (!separators.some((separator) => text.includes(separator))) return;
            event.preventDefault();
            addTags(splitOn(text, separators));
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.defaultPrevented || event.nativeEvent.isComposing || locked) return;
            const input = event.currentTarget;

            if (delimiters.includes(event.key)) {
              if (draft.trim() !== "") {
                event.preventDefault();
                commitDraft();
              } else if (event.key.length === 1) {
                event.preventDefault();
              }
              return;
            }
            if (tags.length === 0) return;

            const isRtl = getComputedStyle(input).direction === "rtl";
            const atStart = input.selectionStart === 0 && input.selectionEnd === 0;
            const towardTags = event.key === (isRtl ? "ArrowRight" : "ArrowLeft");
            if ((event.key === "Backspace" && input.value === "") || (towardTags && atStart)) {
              event.preventDefault();
              focusTag(tags.length - 1);
            }
          }}
        />
        {name === undefined
          ? null
          : items.map((item) => (
              <input
                key={item.key}
                type="hidden"
                name={name}
                value={item.tag}
                form={form}
                disabled={disabled}
              />
            ))}
        <span aria-live="polite" aria-atomic="true" className="sr-only">
          {announcement}
        </span>
      </div>
    );
  }
);
TagsInput.displayName = "TagsInput";

export { TagsInput };
