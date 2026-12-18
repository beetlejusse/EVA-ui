import { HUGEICONS_DEPS, type RegistryEntry, uiItem } from "./define";

/**
 * Pickers and rich inputs: command menu, combobox, calendar, date pickers,
 * one-time-code field, number input, and tags input.
 */
export const pickerEntries: RegistryEntry[] = [
  {
    category: "navigation",
    item: uiItem({
      name: "command",
      title: "Command",
      description:
        "A fast, filterable command menu built on cmdk, with groups, shortcuts, and a ⌘K palette dialog. Fully keyboard-driven.",
      dependencies: ["cmdk", ...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils", "@evaui/dialog"],
    }),
    props: [
      {
        name: "label",
        type: "string",
        description: "Command: accessible label for the search field. Not shown visibly.",
      },
      {
        name: "shouldFilter",
        type: "boolean",
        default: "true",
        description:
          "Command: set false to turn off built-in filtering and sorting, e.g. for server-side results.",
      },
      {
        name: "filter",
        type: "(value: string, search: string, keywords?: string[]) => number",
        description: "Command: custom ranking. Return a score from 0 (hidden) to 1 (best match).",
      },
      {
        name: "loop",
        type: "boolean",
        default: "false",
        description: "Command: wrap around when arrowing past the first or last item.",
      },
      {
        name: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description:
          "CommandDialog: controlled and uncontrolled open state. Other props are forwarded to Command.",
      },
      {
        name: "title",
        type: "string",
        default: '"Command palette"',
        description: "CommandDialog: accessible name of the dialog. Visually hidden.",
      },
      {
        name: "description",
        type: "string",
        default: '"Search for a command to run."',
        description: "CommandDialog: accessible description of the dialog. Visually hidden.",
      },
      {
        name: "contentClassName",
        type: "string",
        description:
          "CommandDialog: classes for the dialog panel; className styles the command menu inside it.",
      },
      {
        name: "value / onValueChange",
        type: "string / (search: string) => void",
        description: "CommandInput: controlled search query.",
      },
      {
        name: "heading",
        type: "React.ReactNode",
        description: "CommandGroup: label rendered above the group's items.",
      },
      {
        name: "onSelect",
        type: "(value: string) => void",
        description: "CommandItem: runs when the item is clicked or chosen with Enter.",
      },
      {
        name: "value",
        type: "string",
        description:
          "CommandItem: unique value used for filtering. Inferred from the text content when omitted.",
      },
      {
        name: "keywords",
        type: "string[]",
        description: "CommandItem: extra search terms that are not displayed.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "CommandItem: show the item but skip it during navigation and selection.",
      },
    ],
    examples: [
      {
        name: "command-dialog",
        title: "Command palette",
        description:
          "CommandDialog puts the menu in a modal. Register the ⌘K / Ctrl+K listener in an effect and remove it on cleanup.",
        code: `const [open, setOpen] = React.useState(false);

React.useEffect(() => {
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      setOpen((current) => !current);
    }
  };
  document.addEventListener("keydown", onKeyDown);
  return () => document.removeEventListener("keydown", onKeyDown);
}, []);

return (
  <CommandDialog open={open} onOpenChange={setOpen}>
    <CommandInput placeholder="Search pages and actions…" />
    <CommandList>
      <CommandEmpty>Nothing matches that search.</CommandEmpty>
      <CommandGroup heading="Pages">
        <CommandItem onSelect={() => setOpen(false)}>Getting started</CommandItem>
        <CommandItem onSelect={() => setOpen(false)}>Theming</CommandItem>
      </CommandGroup>
      <CommandSeparator />
      <CommandGroup heading="Actions">
        <CommandItem onSelect={() => setOpen(false)}>
          Open settings
          <CommandShortcut>⌘,</CommandShortcut>
        </CommandItem>
      </CommandGroup>
    </CommandList>
  </CommandDialog>
);`,
      },
      {
        name: "command-filtering",
        title: "Keywords, disabled items, and the empty state",
        description:
          "Keywords match text that is not displayed, disabled items stay visible but cannot be chosen, and CommandEmpty appears when nothing matches.",
        code: `<Command label="Appearance">
  <CommandInput placeholder="Try “night” or “auto”…" />
  <CommandList>
    <CommandEmpty>No theme matches.</CommandEmpty>
    <CommandGroup heading="Theme">
      <CommandItem value="light" keywords={["day", "bright"]} onSelect={setTheme}>
        Light
      </CommandItem>
      <CommandItem value="dark" keywords={["night", "dim"]} onSelect={setTheme}>
        Dark
      </CommandItem>
      <CommandItem value="system" keywords={["auto", "os"]} onSelect={setTheme}>
        System
      </CommandItem>
      <CommandItem value="high-contrast" disabled>
        High contrast
      </CommandItem>
    </CommandGroup>
  </CommandList>
</Command>`,
      },
    ],
  },
  {
    category: "forms",
    item: uiItem({
      name: "combobox",
      title: "Combobox",
      description:
        "A searchable select driven by an options array, for one value or many. Composes Popover and Command, with groups, keywords, a clear button, and native form support.",
      dependencies: ["cmdk", ...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils", "@evaui/button", "@evaui/command", "@evaui/popover"],
    }),
    props: [
      {
        name: "options",
        type: "{ value: string; label: string; disabled?: boolean; group?: string; keywords?: string[] }[]",
        required: true,
        description:
          "The options to choose from. Options sharing a group are listed under that heading; keywords are extra search terms.",
      },
      {
        name: "multiple",
        type: "boolean",
        default: "false",
        description:
          "Allow several selections. The value and onValueChange switch from string to string[], and the list stays open while picking.",
      },
      {
        name: "value / defaultValue",
        type: "string | string[]",
        description:
          "Controlled and uncontrolled selection. In single mode an empty string means no selection.",
      },
      {
        name: "onValueChange",
        type: "(value: string) => void | (value: string[]) => void",
        description: "Called with the new selection, typed to match the mode.",
      },
      {
        name: "placeholder",
        type: "string",
        default: '"Select an option"',
        description: "Trigger text while nothing is selected.",
      },
      {
        name: "searchPlaceholder",
        type: "string",
        default: '"Search…"',
        description: "Placeholder and accessible label of the search field.",
      },
      {
        name: "emptyMessage",
        type: "React.ReactNode",
        default: '"No results found."',
        description: "Shown in the list when no option matches the search.",
      },
      {
        name: "clearable",
        type: "boolean",
        default: "false",
        description:
          "Show a clear button on the trigger, and let a single selection be toggled off from the list.",
      },
      {
        name: "name",
        type: "string",
        description:
          "Field name. Renders hidden inputs (one per value in multiple mode) so the selection submits with native forms.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Disable the trigger and exclude the value from form submission.",
      },
      {
        name: "align",
        type: '"start" | "center" | "end"',
        default: '"start"',
        description:
          "Alignment of the list against the trigger. The list matches the trigger width.",
      },
      {
        name: "className",
        type: "string",
        description: "Classes for the root element, e.g. to set a width. Full width by default.",
      },
      {
        name: "...props",
        type: "React.ButtonHTMLAttributes<HTMLButtonElement>",
        description:
          "Other props (id, aria-invalid, aria-describedby, …) and the ref are forwarded to the trigger button.",
      },
    ],
    examples: [
      {
        name: "combobox-multiple",
        title: "Multiple selection",
        description:
          "With multiple the value is an array. The trigger lists the labels, truncates them when they do not fit, and shows a count.",
        code: `const [reviewers, setReviewers] = React.useState<string[]>(["ada", "grace"]);

<Combobox
  multiple
  clearable
  options={people}
  value={reviewers}
  onValueChange={setReviewers}
  placeholder="Assign reviewers"
  searchPlaceholder="Search people…"
  emptyMessage="Nobody by that name."
/>`,
      },
      {
        name: "combobox-groups",
        title: "Groups and keywords",
        description:
          "Options with the same group share a heading. Keywords let “ist” or “gmt” find a time zone by its abbreviation.",
        code: `const timezones = [
  { value: "America/New_York", label: "Eastern Time", group: "Americas", keywords: ["est"] },
  { value: "Europe/London", label: "Greenwich Mean Time", group: "Europe", keywords: ["gmt"] },
  { value: "Asia/Kolkata", label: "India Standard Time", group: "Asia", keywords: ["ist"] },
];

<Combobox
  clearable
  options={timezones}
  defaultValue="Europe/London"
  placeholder="Select a time zone"
  searchPlaceholder="Search by name or abbreviation…"
/>`,
      },
      {
        name: "combobox-form",
        title: "In a native form",
        description:
          "Give it a name and it submits like a select: one field in single mode, one entry per value in multiple mode. It also follows form reset.",
        code: `<form action={deploy}>
  <Label htmlFor="plan">Plan</Label>
  <Combobox id="plan" name="plan" options={plans} defaultValue="pro" />

  <Label htmlFor="regions">Regions</Label>
  <Combobox id="regions" name="regions" multiple options={regions} defaultValue={["fra1"]} />

  <Button type="submit">Deploy</Button>
</form>

// formData.get("plan") → "pro"
// formData.getAll("regions") → ["fra1"]`,
      },
    ],
  },
  {
    category: "forms",
    item: uiItem({
      name: "calendar",
      title: "Calendar",
      description:
        "A themed month grid for picking a day, several days, or a range, built on react-day-picker 10. Supports dropdown captions, multiple months, disabled days, and RTL.",
      dependencies: ["react-day-picker", ...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils", "@evaui/button"],
    }),
    props: [
      {
        name: "mode",
        type: '"single" | "multiple" | "range"',
        description:
          "Selection mode. Without it the calendar is a read-only display (unless onDayClick is set).",
      },
      {
        name: "selected / onSelect",
        type: "Date | Date[] | DateRange / (selected) => void",
        description:
          "The selection and its change handler, typed by mode. Omit onSelect to let the calendar keep its own state.",
      },
      {
        name: "required",
        type: "boolean",
        default: "false",
        description: "Prevent the selection from being cleared by picking it again.",
      },
      {
        name: "captionLayout",
        type: '"label" | "dropdown" | "dropdown-months" | "dropdown-years"',
        default: '"label"',
        description:
          "Show the month and year as text or as dropdowns. Dropdowns span startMonth to endMonth.",
      },
      {
        name: "showOutsideDays",
        type: "boolean",
        default: "true",
        description: "Show the days of the previous and next month that fill the grid.",
      },
      {
        name: "numberOfMonths",
        type: "number",
        default: "1",
        description:
          "Months shown at once. They stack on small screens and sit side by side from md.",
      },
      {
        name: "disabled",
        type: "Matcher | Matcher[]",
        description:
          "Days that cannot be selected: dates, ranges, { before }, { after }, { dayOfWeek }, or a function.",
      },
      {
        name: "defaultMonth / month / onMonthChange",
        type: "Date / Date / (month: Date) => void",
        description: "Uncontrolled and controlled visible month.",
      },
      {
        name: "startMonth / endMonth",
        type: "Date",
        description: "Limits of the month navigation and of the caption dropdowns.",
      },
      {
        name: "showWeekNumber",
        type: "boolean",
        default: "false",
        description: "Add a column with the week numbers.",
      },
      {
        name: "locale / dir",
        type: 'Locale / "ltr" | "rtl"',
        description:
          "Localize names and week start with a locale from react-day-picker/locale; dir mirrors the layout and arrow keys.",
      },
      {
        name: "classNames",
        type: "Partial<ClassNames>",
        description:
          "Per-element class overrides, merged with the defaults. Set --cell-size through className to resize the cells.",
      },
      {
        name: "...props",
        type: "DayPickerProps",
        description: "Every other react-day-picker prop is forwarded.",
      },
    ],
    examples: [
      {
        name: "calendar-range",
        title: "Range across two months",
        description:
          'mode="range" selects a start and an end; the days between them are joined in a band.',
        code: `const [range, setRange] = React.useState<DateRange | undefined>();

<Calendar
  mode="range"
  numberOfMonths={2}
  selected={range}
  onSelect={setRange}
  className="rounded-lg border shadow-xs"
/>`,
      },
      {
        name: "calendar-dropdown",
        title: "Month and year dropdowns",
        description:
          "For dates far from today, such as a date of birth. startMonth and endMonth bound the years on offer.",
        code: `<Calendar
  mode="single"
  captionLayout="dropdown"
  startMonth={new Date(1940, 0)}
  endMonth={new Date()}
  disabled={{ after: new Date() }}
  selected={date}
  onSelect={setDate}
  className="rounded-lg border shadow-xs"
/>`,
      },
      {
        name: "calendar-disabled",
        title: "Multiple days, disabled days, week numbers",
        description:
          "Matchers disable past days and weekends, max caps the selection at three days, and showWeekNumber adds the week column.",
        code: `<Calendar
  mode="multiple"
  max={3}
  showWeekNumber
  disabled={[{ before: new Date() }, { dayOfWeek: [0, 6] }]}
  selected={days}
  onSelect={setDays}
  footer={\`\${days?.length ?? 0} of 3 delivery days chosen.\`}
  className="rounded-lg border shadow-xs"
/>`,
      },
    ],
  },
  {
    category: "forms",
    item: uiItem({
      name: "date-picker",
      title: "Date Picker",
      description:
        "DatePicker and DateRangePicker: a button that opens a Calendar in a Popover. Controlled or uncontrolled, formattable, and form-ready, with no date library of its own.",
      dependencies: [...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils", "@evaui/button", "@evaui/calendar", "@evaui/popover"],
    }),
    props: [
      {
        name: "value / defaultValue",
        type: "Date | null (DatePicker) · DateRange | null (DateRangePicker)",
        description:
          "Controlled and uncontrolled value. null means empty; undefined leaves the picker uncontrolled.",
      },
      {
        name: "onValueChange",
        type: "(value: Date | null) => void · (value: DateRange | null) => void",
        description:
          "Called when a date is picked or cleared. The range picker only reports complete ranges.",
      },
      {
        name: "placeholder",
        type: "string",
        default: '"Pick a date" · "Pick a date range"',
        description: "Trigger text while there is no value. Also names the calendar popover.",
      },
      {
        name: "formatDate",
        type: "(date: Date) => string",
        default: "Intl medium date, en-US",
        description:
          "Formats the trigger text. The default is locale-fixed so server and client render the same text; pass your own to localize.",
      },
      {
        name: "calendarProps",
        type: "Partial<CalendarProps>",
        description:
          "Forwarded to the Calendar: disabled days, captionLayout, startMonth, locale, min/max, numberOfMonths, …",
      },
      {
        name: "name",
        type: "string",
        description:
          "Renders a hidden input. A date submits as yyyy-mm-dd (local date parts); a range as the ISO 8601 interval yyyy-mm-dd/yyyy-mm-dd.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Disable the trigger and exclude the value from form submission.",
      },
      {
        name: "align",
        type: '"start" | "center" | "end"',
        default: '"start"',
        description: "Alignment of the calendar against the trigger.",
      },
      {
        name: "...props",
        type: "React.ButtonHTMLAttributes<HTMLButtonElement>",
        description:
          "Other props, className, and the ref go to the trigger button, which is full width by default.",
      },
    ],
    examples: [
      {
        name: "date-picker-range",
        title: "Date range",
        description:
          "The first pick starts the range and the second completes it, then the popover closes. Two months show on wide screens. Including the trigger's own id in aria-labelledby makes screen readers announce the label and the value.",
        code: `const [stay, setStay] = React.useState<DateRange | null>(null);

<Label id="stay-label" htmlFor="stay">Stay</Label>
<DateRangePicker
  id="stay"
  aria-labelledby="stay-label stay"
  value={stay}
  onValueChange={setStay}
  placeholder="Check-in – Check-out"
/>`,
      },
      {
        name: "date-picker-constraints",
        title: "Constraints and formatting",
        description:
          "calendarProps passes straight to the Calendar; formatDate controls the trigger text.",
        code: `<DatePicker
  defaultValue={new Date(1992, 5, 23)}
  calendarProps={{
    captionLayout: "dropdown",
    startMonth: new Date(1930, 0),
    disabled: { after: new Date() },
  }}
/>

<DatePicker
  placeholder="Weekdays only"
  formatDate={(date) =>
    date.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "long" })
  }
  calendarProps={{ disabled: [{ before: new Date() }, { dayOfWeek: [0, 6] }] }}
/>`,
      },
      {
        name: "date-picker-form",
        title: "In a native form",
        description:
          "With a name the value is submitted through a hidden input, and the pickers follow form reset.",
        code: `<form action={save}>
  <DatePicker name="start" defaultValue={new Date(2027, 0, 4)} />
  <DateRangePicker
    name="leave"
    defaultValue={{ from: new Date(2027, 2, 22), to: new Date(2027, 2, 26) }}
  />
  <Button type="submit">Save</Button>
</form>

// formData.get("start") → "2027-01-04"
// formData.get("leave") → "2027-03-22/2027-03-26"`,
      },
    ],
  },
  {
    category: "forms",
    item: uiItem({
      name: "input-otp",
      title: "Input OTP",
      description:
        "A one-time-code field with per-character slots, built on input-otp. One real input underneath, so paste, autofill, and password managers work.",
      dependencies: ["input-otp", ...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "maxLength",
        type: "number",
        required: true,
        description: "InputOTP: number of characters. Render one InputOTPSlot per character.",
      },
      {
        name: "value / onChange",
        type: "string / (value: string) => void",
        description: "InputOTP: controlled value. onChange receives the string, not an event.",
      },
      {
        name: "onComplete",
        type: "(value: string) => void",
        description: "InputOTP: called once every slot is filled.",
      },
      {
        name: "pattern",
        type: "string",
        description:
          "InputOTP: regular expression the whole value must match, e.g. REGEXP_ONLY_DIGITS from input-otp.",
      },
      {
        name: "pasteTransformer",
        type: "(pasted: string) => string",
        description: "InputOTP: clean pasted text before it is applied, e.g. to strip dashes.",
      },
      {
        name: "aria-invalid",
        type: "boolean",
        description: "InputOTP: switches every slot to the destructive color.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "InputOTP: disable the field and dim the slots.",
      },
      {
        name: "containerClassName",
        type: "string",
        description:
          "InputOTP: classes for the wrapper around the slots; className targets the input.",
      },
      {
        name: "index",
        type: "number",
        required: true,
        description: "InputOTPSlot: zero-based position of the character this slot shows.",
      },
    ],
    examples: [
      {
        name: "input-otp-pattern",
        title: "Restricting characters",
        description:
          "pattern rejects keystrokes and pastes that do not match. Set inputMode to pick the right mobile keyboard.",
        code: `import { REGEXP_ONLY_DIGITS, REGEXP_ONLY_DIGITS_AND_CHARS } from "input-otp";

<InputOTP maxLength={4} pattern={REGEXP_ONLY_DIGITS} inputMode="numeric" aria-label="Card PIN">
  <InputOTPGroup>
    <InputOTPSlot index={0} />
    <InputOTPSlot index={1} />
    <InputOTPSlot index={2} />
    <InputOTPSlot index={3} />
  </InputOTPGroup>
</InputOTP>

<InputOTP
  maxLength={6}
  pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
  inputMode="text"
  pasteTransformer={(pasted) => pasted.replaceAll("-", "")}
  aria-label="Invite code"
>
  …
</InputOTP>`,
      },
      {
        name: "input-otp-controlled",
        title: "Controlled, with verification",
        description:
          "Control the value, verify in onComplete, and report a wrong code with aria-invalid and a described-by message.",
        code: `const [code, setCode] = React.useState("");
const [status, setStatus] = React.useState<"idle" | "verifying" | "verified" | "invalid">("idle");

<InputOTP
  maxLength={6}
  pattern={REGEXP_ONLY_DIGITS}
  value={code}
  onChange={(next) => {
    setCode(next);
    setStatus("idle");
  }}
  onComplete={() => setStatus("verifying")}
  disabled={status === "verifying" || status === "verified"}
  aria-invalid={status === "invalid"}
  aria-describedby="code-status"
>
  <InputOTPGroup>
    {[0, 1, 2, 3, 4, 5].map((index) => (
      <InputOTPSlot key={index} index={index} />
    ))}
  </InputOTPGroup>
</InputOTP>
<p id="code-status" aria-live="polite">{messages[status]}</p>`,
      },
    ],
  },
  {
    category: "forms",
    item: uiItem({
      name: "number-input",
      title: "Number Input",
      description:
        "A numeric field with joined stepper buttons that follows the WAI-ARIA spinbutton pattern: keyboard stepping, hold-to-repeat, clamping, and drift-free decimals. No dependencies beyond the icons.",
      dependencies: ["class-variance-authority", ...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "value / defaultValue",
        type: "number | null",
        description:
          "Controlled and uncontrolled value. null means an empty field; undefined leaves it uncontrolled.",
      },
      {
        name: "onValueChange",
        type: "(value: number | null) => void",
        description:
          "Called when a value is committed: on step, and on blur or Enter after typing.",
      },
      {
        name: "min / max",
        type: "number",
        description:
          "Bounds. Typed values are clamped, the matching button disables at a bound, and Home/End jump to them.",
      },
      {
        name: "step",
        type: "number",
        default: "1",
        description: "Amount for the buttons and ArrowUp/ArrowDown.",
      },
      {
        name: "largeStep",
        type: "number",
        default: "step × 10",
        description: "Amount for PageUp/PageDown and Shift+Arrow.",
      },
      {
        name: "precision",
        type: "number",
        default: "decimals of step",
        description: "Decimal places values are rounded to and displayed with.",
      },
      {
        name: "size",
        type: '"default" | "sm" | "lg"',
        default: '"default"',
        description: "Height of the control: 36, 32, or 40 pixels.",
      },
      {
        name: "disabled / readOnly",
        type: "boolean",
        default: "false",
        description: "Disable the control, or keep it focusable but unchangeable.",
      },
      {
        name: "aria-invalid",
        type: "boolean",
        description: "Switches the border and focus ring to the destructive color.",
      },
      {
        name: "className",
        type: "string",
        description: "Classes for the root element. Full width by default.",
      },
      {
        name: "...props",
        type: "React.InputHTMLAttributes<HTMLInputElement>",
        description:
          "name, required, placeholder, id and other native attributes, and the ref, go to the input.",
      },
    ],
    examples: [
      {
        name: "number-input-decimal",
        title: "Decimal steps",
        description:
          "Precision follows the step, so 0.1 steps never show floating-point noise and prices keep two decimals. Without min, values can go negative.",
        code: `<NumberInput value={opacity} onValueChange={setOpacity} min={0} max={1} step={0.1} largeStep={0.5} />

<NumberInput name="price" defaultValue={19.99} min={0} step={0.01} largeStep={1} />

<NumberInput defaultValue={-8} step={4} />`,
      },
      {
        name: "number-input-sizes",
        title: "Sizes and states",
        description: "Three sizes, plus disabled, read-only, and invalid.",
        code: `<NumberInput size="sm" defaultValue={8} aria-label="Small" />
<NumberInput defaultValue={9} aria-label="Default" />
<NumberInput size="lg" defaultValue={10} aria-label="Large" />
<NumberInput defaultValue={3} disabled aria-label="Disabled" />
<NumberInput defaultValue={3} readOnly aria-label="Read only" />
<NumberInput defaultValue={0} min={0} aria-invalid="true" aria-describedby="guests-error" />`,
      },
    ],
  },
  {
    category: "forms",
    item: uiItem({
      name: "tags-input",
      title: "Tags Input",
      description:
        "A text field that collects values as removable chips, with validation, paste splitting, full keyboard editing, and live announcements. No dependencies beyond the icons.",
      dependencies: [...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "value / defaultValue",
        type: "string[]",
        description: "Controlled and uncontrolled list of tags.",
      },
      {
        name: "onValueChange",
        type: "(value: string[]) => void",
        description: "Called with the new list whenever a tag is added or removed.",
      },
      {
        name: "placeholder",
        type: "string",
        description: "Shown in the text input while there are no tags.",
      },
      {
        name: "max",
        type: "number",
        description: "Maximum number of tags. Further tags are rejected.",
      },
      {
        name: "allowDuplicates",
        type: "boolean",
        default: "false",
        description: "Allow the same tag more than once.",
      },
      {
        name: "delimiters",
        type: "string[]",
        default: '["Enter", ","]',
        description:
          "KeyboardEvent.key values that turn the typed text into a tag. Single characters also split typed and pasted text.",
      },
      {
        name: "validate",
        type: "(tag: string, tags: string[]) => boolean",
        description: "Return false to reject a tag. Receives the trimmed tag and the current list.",
      },
      {
        name: "onInvalid",
        type: '(tag: string, reason: "duplicate" | "max" | "invalid") => void',
        description: "Called for each rejected tag with the reason, e.g. to show a message.",
      },
      {
        name: "addOnBlur",
        type: "boolean",
        default: "false",
        description: "Turn the remaining text into a tag when focus leaves the field.",
      },
      {
        name: "addOnPaste",
        type: "boolean",
        default: "true",
        description: "Split pasted text on the delimiters, new lines, and tabs, and add each part.",
      },
      {
        name: "name",
        type: "string",
        description: "Renders one hidden input per tag so the list submits with native forms.",
      },
      {
        name: "disabled / readOnly",
        type: "boolean",
        default: "false",
        description: "Disable the field, or show the tags without letting them change.",
      },
      {
        name: "...props",
        type: "React.InputHTMLAttributes<HTMLInputElement>",
        description:
          "id, aria-invalid, aria-describedby and other native attributes, and the ref, go to the text input; className goes to the root.",
      },
    ],
    examples: [
      {
        name: "tags-input-validation",
        title: "Validation and limits",
        description:
          "validate rejects anything that is not an email, max caps the list, and onInvalid reports why a tag was refused. Space is added as a delimiter and the text is committed on blur.",
        code: `const [emails, setEmails] = React.useState<string[]>([]);
const [error, setError] = React.useState<string | null>(null);

<TagsInput
  inputMode="email"
  value={emails}
  onValueChange={(next) => {
    setEmails(next);
    setError(null);
  }}
  max={5}
  delimiters={["Enter", ",", " "]}
  addOnBlur
  validate={isEmail}
  onInvalid={(tag, reason) => setError(messages[reason](tag))}
  aria-invalid={error ? "true" : undefined}
  aria-describedby="invite-message"
/>
<p id="invite-message">{error ?? "Separate addresses with a space or comma."}</p>`,
      },
      {
        name: "tags-input-form",
        title: "In a native form, and read-only",
        description:
          "With a name each tag is submitted as its own entry and the field follows form reset. readOnly shows the tags without the remove buttons.",
        code: `<form action={createIssue}>
  <TagsInput name="labels" defaultValue={["bug", "needs triage"]} max={4} />
  <TagsInput defaultValue={["Ada Lovelace", "Grace Hopper"]} readOnly aria-label="Reviewers" />
  <Button type="submit">Create issue</Button>
</form>

// formData.getAll("labels") → ["bug", "needs triage"]`,
      },
    ],
  },
];
