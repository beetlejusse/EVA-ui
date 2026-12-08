"use client";

import { Cancel01Icon, Tick02Icon, UnfoldMoreIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { defaultFilter } from "cmdk";
import * as React from "react";

import { buttonVariants } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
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

/** Rank an option against the query by its label and keywords, never its raw value. */
function filterOption(_value: string, search: string, keywords?: string[]) {
  const [label = "", ...rest] = keywords ?? [];
  return defaultFilter(label, search, rest);
}

export interface ComboboxOption {
  /** Unique value reported by `onValueChange` and submitted with forms. */
  value: string;
  /** Text shown in the list and on the trigger, and matched by the search. */
  label: string;
  /** Show the option but prevent selecting it. */
  disabled?: boolean;
  /** Heading the option is listed under. Options without a group come first. */
  group?: string;
  /** Extra search terms that are not displayed. */
  keywords?: string[];
}

interface ComboboxBaseProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "value" | "defaultValue" | "onChange" | "children" | "role" | "type"
  > {
  /** The options to choose from. */
  options: ComboboxOption[];
  /** Trigger text while nothing is selected. */
  placeholder?: string;
  /** Placeholder and accessible label of the search field. */
  searchPlaceholder?: string;
  /** Shown in the list when no option matches the search. */
  emptyMessage?: React.ReactNode;
  /** Show a clear button, and let a single selection be toggled off from the list. */
  clearable?: boolean;
  /** Field name. Renders hidden inputs so the selection submits with native forms. */
  name?: string;
  /** Alignment of the list against the trigger. */
  align?: "start" | "center" | "end";
}

export interface ComboboxSingleProps extends ComboboxBaseProps {
  /** Allow several options to be selected; the value becomes a `string[]`. */
  multiple?: false;
  /** The selected value (controlled). An empty string means no selection. */
  value?: string;
  /** The initially selected value (uncontrolled). */
  defaultValue?: string;
  /** Called with the new value, or an empty string when the selection is cleared. */
  onValueChange?: (value: string) => void;
}

export interface ComboboxMultipleProps extends ComboboxBaseProps {
  /** Allow several options to be selected; the value becomes a `string[]`. */
  multiple: true;
  /** The selected values (controlled), in the order they were picked. */
  value?: string[];
  /** The initially selected values (uncontrolled). */
  defaultValue?: string[];
  /** Called with the new list of values. */
  onValueChange?: (value: string[]) => void;
}

export type ComboboxProps = ComboboxSingleProps | ComboboxMultipleProps;

/**
 * A searchable select driven by an `options` array, for one value or, with
 * `multiple`, several. Composes `Popover` and `Command`.
 *
 * The trigger is a `role="combobox"` button that reports `aria-expanded` and
 * points at the listbox. Enter, Space or the Arrow keys open the list and
 * move focus to the search field; typing filters by label and keywords,
 * Arrow keys move through the matches and Enter picks one. Choosing a single
 * value or pressing Escape closes the list and returns focus to the trigger.
 * The ref and any extra props go to the trigger; `className` sizes the root.
 */
const Combobox = React.forwardRef<HTMLButtonElement, ComboboxProps>((props, forwardedRef) => {
  const {
    options,
    multiple = false,
    value: valueProp,
    defaultValue,
    onValueChange,
    placeholder = "Select an option",
    searchPlaceholder = "Search…",
    emptyMessage = "No results found.",
    clearable = false,
    disabled = false,
    name,
    form,
    align = "start",
    className,
    onKeyDown,
    ...triggerProps
  } = props;

  const emptyValue = multiple ? [] : "";
  const [value, setValue] = useControllableState<string | string[]>(
    valueProp,
    defaultValue ?? emptyValue,
    onValueChange as ((value: string | string[]) => void) | undefined
  );
  const [open, setOpen] = React.useState(false);
  const [listId, setListId] = React.useState<string>();

  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const setTriggerRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      triggerRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef]
  );
  const setListRef = React.useCallback((node: HTMLDivElement | null) => {
    setListId(node?.id || undefined);
  }, []);

  const initialValue = React.useRef(value);
  useFormReset(triggerRef, () => setValue(initialValue.current));

  const selected = React.useMemo(
    () => (Array.isArray(value) ? value : value ? [value] : []),
    [value]
  );

  const groups = React.useMemo(() => {
    const ungrouped: ComboboxOption[] = [];
    const grouped = new Map<string, ComboboxOption[]>();
    for (const option of options) {
      if (!option.group) ungrouped.push(option);
      else grouped.set(option.group, [...(grouped.get(option.group) ?? []), option]);
    }
    const result: { heading?: string; options: ComboboxOption[] }[] = [];
    if (ungrouped.length > 0) result.push({ options: ungrouped });
    for (const [heading, items] of grouped) result.push({ heading, options: items });
    return result;
  }, [options]);

  const selectedLabels = React.useMemo(() => {
    const labels = new Map(options.map((option) => [option.value, option.label]));
    return selected.flatMap((item) => labels.get(item) ?? []);
  }, [options, selected]);

  const hasValue = selected.length > 0;
  const showClear = clearable && hasValue && !disabled;

  const handleSelect = (optionValue: string) => {
    if (multiple) {
      setValue(
        selected.includes(optionValue)
          ? selected.filter((item) => item !== optionValue)
          : [...selected, optionValue]
      );
      return;
    }
    const next = clearable && optionValue === value ? "" : optionValue;
    if (next !== value) setValue(next);
    setOpen(false);
  };

  const handleClear = () => {
    setValue(emptyValue);
    triggerRef.current?.focus();
  };

  return (
    <div data-slot="combobox" className={cn("relative w-full min-w-0", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            ref={setTriggerRef}
            type="button"
            role="combobox"
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            data-slot="combobox-trigger"
            data-placeholder={hasValue ? undefined : ""}
            disabled={disabled}
            form={form}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "w-full min-w-0 justify-between px-3 font-normal active:translate-y-0"
            )}
            {...triggerProps}
            onKeyDown={(event) => {
              onKeyDown?.(event);
              if (event.defaultPrevented) return;
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                setOpen(true);
              }
            }}
          >
            <span className={cn("truncate", !hasValue && "text-muted-foreground")}>
              {selectedLabels.length > 0 ? selectedLabels.join(", ") : placeholder}
            </span>
            <span className="flex shrink-0 items-center gap-2">
              {multiple && selected.length > 1 ? (
                <span
                  aria-hidden="true"
                  data-slot="combobox-count"
                  className="rounded-sm bg-secondary px-1.5 py-0.5 font-medium text-secondary-foreground text-xs tabular-nums leading-none"
                >
                  {selected.length}
                </span>
              ) : null}
              {showClear ? <span aria-hidden="true" className="size-5" /> : null}
              <HugeiconsIcon
                icon={UnfoldMoreIcon}
                strokeWidth={2}
                aria-hidden="true"
                className="text-muted-foreground"
              />
            </span>
          </button>
        </PopoverTrigger>
        <PopoverContent
          role="presentation"
          align={align}
          className="w-(--radix-popover-trigger-width) min-w-48 p-0"
        >
          <Command label={searchPlaceholder} filter={filterOption} defaultValue={selected[0]}>
            <CommandInput placeholder={searchPlaceholder} />
            <CommandList
              ref={setListRef}
              aria-multiselectable={multiple || undefined}
              className="max-h-[min(18rem,calc(var(--radix-popover-content-available-height)-3rem))]"
            >
              <CommandEmpty>{emptyMessage}</CommandEmpty>
              {groups.map((group) => (
                <CommandGroup key={group.heading ?? ""} heading={group.heading}>
                  {group.options.map((option) => {
                    const isSelected = selected.includes(option.value);
                    return (
                      <CommandItem
                        key={option.value}
                        value={option.value}
                        keywords={[option.label, ...(option.keywords ?? [])]}
                        disabled={option.disabled}
                        aria-checked={isSelected}
                        data-checked={isSelected}
                        onSelect={() => handleSelect(option.value)}
                      >
                        <span className="truncate">{option.label}</span>
                        <HugeiconsIcon
                          icon={Tick02Icon}
                          strokeWidth={2}
                          aria-hidden="true"
                          className={cn("ms-auto text-current", !isSelected && "opacity-0")}
                        />
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              ))}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {showClear ? (
        <div className="pointer-events-none absolute inset-y-px end-px flex items-center gap-2 pe-3">
          <button
            type="button"
            data-slot="combobox-clear"
            onClick={handleClear}
            className="pointer-events-auto flex size-5 items-center justify-center rounded-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_svg]:pointer-events-none [&_svg]:size-3.5 [&_svg]:shrink-0"
          >
            <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} aria-hidden="true" />
            <span className="sr-only">Clear selection</span>
          </button>
          <span aria-hidden="true" className="size-4" />
        </div>
      ) : null}
      {name === undefined
        ? null
        : (multiple ? selected : [selected[0] ?? ""]).map((item) => (
            <input
              key={item}
              type="hidden"
              name={name}
              value={item}
              form={form}
              disabled={disabled}
            />
          ))}
    </div>
  );
});
Combobox.displayName = "Combobox";

export { Combobox };
