import { HUGEICONS_DEPS, type RegistryEntry, uiItem } from "./define";

/**
 * Form controls: everything a user types into, ticks, drags, or picks from,
 * plus the `field` composition that lays a control out with its label, help
 * text, and error.
 */
export const inputEntries: RegistryEntry[] = [
  {
    category: "forms",
    item: uiItem({
      name: "textarea",
      title: "Textarea",
      description:
        "A multi-line text field that grows with its content. A styled native textarea, so every attribute and form library works unchanged.",
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "className",
        type: "string",
        description:
          "Add `max-h-*` to cap the automatic growth (the field then scrolls), or `min-h-*` to start taller.",
      },
      {
        name: "aria-invalid",
        type: "boolean",
        description: "Switches the border and focus ring to the destructive color.",
      },
      {
        name: "...props",
        type: "React.TextareaHTMLAttributes<HTMLTextAreaElement>",
        description:
          "All native textarea attributes are forwarded. `rows` only applies in browsers without `field-sizing`.",
      },
    ],
    examples: [
      {
        name: "textarea-max-height",
        title: "Capped growth",
        description:
          "The field grows line by line until it reaches the `max-h-*` you set, then scrolls.",
        code: `<form className="grid gap-2">
  <Label htmlFor="comment">Add a comment</Label>
  <Textarea id="comment" name="comment" className="max-h-40" />
  <Button type="submit" size="sm">Comment</Button>
</form>`,
      },
      {
        name: "textarea-counter",
        title: "Character count",
        description:
          "Pair `maxLength` with a counter and reference it through `aria-describedby` so it is read with the field.",
        code: `const [bio, setBio] = React.useState("");

<div className="grid gap-2">
  <Label htmlFor="bio">Bio</Label>
  <Textarea
    id="bio"
    value={bio}
    onChange={(event) => setBio(event.target.value)}
    maxLength={160}
    aria-describedby="bio-count"
  />
  <p id="bio-count" className="text-end text-muted-foreground text-xs tabular-nums">
    {160 - bio.length} of 160 characters left
  </p>
</div>`,
      },
      {
        name: "textarea-states",
        title: "States",
        description:
          "Disabled, read-only, and invalid. Pair `aria-invalid` with `aria-describedby` so the message is announced.",
        code: `<Textarea placeholder="Disabled" disabled />
<Textarea defaultValue="Read only" readOnly />
<Textarea
  defaultValue="Too"
  aria-invalid="true"
  aria-describedby="reason-error"
/>
<p id="reason-error" className="text-destructive text-sm">
  Please write at least 20 characters.
</p>`,
      },
    ],
  },
  {
    category: "forms",
    item: uiItem({
      name: "checkbox",
      title: "Checkbox",
      description:
        "A control that is on, off, or indeterminate, built on Radix Checkbox. Keyboard accessible and submits with native forms.",
      dependencies: ["@radix-ui/react-checkbox", ...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "checked / defaultChecked",
        type: 'boolean | "indeterminate"',
        description:
          'Controlled and uncontrolled state. `"indeterminate"` shows a dash and is announced as mixed.',
      },
      {
        name: "onCheckedChange",
        type: '(checked: boolean | "indeterminate") => void',
        description: "Called when the user toggles the checkbox.",
      },
      {
        name: "name / value",
        type: "string / string",
        default: '— / "on"',
        description: "Submitted with the surrounding form when the checkbox is checked.",
      },
      {
        name: "required",
        type: "boolean",
        default: "false",
        description: "The checkbox must be checked before its form can be submitted.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Prevents interaction and dims the control (and a following peer Label).",
      },
      {
        name: "aria-invalid",
        type: "boolean",
        description: "Switches the border and focus ring to the destructive color.",
      },
    ],
    examples: [
      {
        name: "checkbox-indeterminate",
        title: "Indeterminate",
        description:
          "A parent checkbox is checked, unchecked, or indeterminate depending on its children. Clicking it selects or clears them all.",
        code: `const [granted, setGranted] = React.useState(["read", "write"]);
const parent =
  granted.length === permissions.length ? true : granted.length > 0 ? "indeterminate" : false;

<Checkbox
  id="all"
  checked={parent}
  onCheckedChange={(checked) =>
    setGranted(checked === true ? permissions.map((p) => p.id) : [])
  }
/>
<Label htmlFor="all">All permissions</Label>

{permissions.map((permission) => (
  <div key={permission.id} className="flex items-center gap-3">
    <Checkbox
      id={permission.id}
      checked={granted.includes(permission.id)}
      onCheckedChange={(checked) =>
        setGranted((current) =>
          checked === true
            ? [...current, permission.id]
            : current.filter((id) => id !== permission.id)
        )
      }
    />
    <Label htmlFor={permission.id}>{permission.label}</Label>
  </div>
))}`,
      },
      {
        name: "checkbox-states",
        title: "States",
        description:
          "Disabled and invalid. A Label placed right after a disabled checkbox dims with it.",
        code: `<div className="flex items-center gap-3">
  <Checkbox id="disabled" disabled />
  <Label htmlFor="disabled">Disabled</Label>
</div>

<div className="flex items-start gap-3">
  <Checkbox id="terms" aria-invalid="true" aria-describedby="terms-error" />
  <div className="grid gap-1.5">
    <Label htmlFor="terms">I accept the terms of service</Label>
    <p id="terms-error" className="text-destructive text-sm">
      You need to accept the terms to continue.
    </p>
  </div>
</div>`,
      },
      {
        name: "checkbox-form",
        title: "In a form",
        description:
          "Give the checkboxes of a group the same `name` and read them with `FormData.getAll`, exactly like native inputs.",
        code: `<form
  onSubmit={(event) => {
    event.preventDefault();
    const channels = new FormData(event.currentTarget).getAll("channels");
  }}
>
  <fieldset className="grid gap-3">
    <legend className="mb-3 font-medium text-sm">Notify me by</legend>
    <div className="flex items-center gap-3">
      <Checkbox id="email" name="channels" value="email" defaultChecked />
      <Label htmlFor="email">Email</Label>
    </div>
    <div className="flex items-center gap-3">
      <Checkbox id="push" name="channels" value="push" />
      <Label htmlFor="push">Push notifications</Label>
    </div>
  </fieldset>
  <Button type="submit">Save preferences</Button>
</form>`,
      },
    ],
  },
  {
    category: "forms",
    item: uiItem({
      name: "radio-group",
      title: "Radio Group",
      description:
        "A set of options where exactly one can be chosen, built on Radix RadioGroup with roving focus, arrow-key selection, and RTL support.",
      dependencies: ["@radix-ui/react-radio-group", ...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "value / defaultValue / onValueChange",
        type: "string / string / (value: string) => void",
        description: "RadioGroup: controlled and uncontrolled selection.",
      },
      {
        name: "name",
        type: "string",
        description: "RadioGroup: submits the selected value with the surrounding form.",
      },
      {
        name: "orientation",
        type: '"horizontal" | "vertical"',
        description:
          "RadioGroup: which arrow keys move between items, and the announced orientation. Lay the items out with `className`.",
      },
      {
        name: "required",
        type: "boolean",
        default: "false",
        description: "RadioGroup: an option must be chosen before the form can be submitted.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "RadioGroup / RadioGroupItem: disable the whole group or a single option.",
      },
      {
        name: "loop",
        type: "boolean",
        default: "true",
        description: "RadioGroup: arrow keys wrap from the last item to the first.",
      },
      {
        name: "dir",
        type: '"ltr" | "rtl"',
        description: "RadioGroup: reading direction. Left and Right swap in RTL.",
      },
      {
        name: "value",
        type: "string",
        required: true,
        description: "RadioGroupItem: the value this option submits and reports.",
      },
    ],
    examples: [
      {
        name: "radio-group-cards",
        title: "Cards",
        description:
          "Wrap each item in a Label for a card-sized click target. `aria-labelledby` and `aria-describedby` keep the name short and the description separate.",
        code: `<RadioGroup defaultValue="team" aria-label="Plan">
  {plans.map((plan) => (
    <Label
      key={plan.value}
      htmlFor={plan.value}
      className="cursor-pointer items-start gap-3 rounded-lg border p-4 font-normal leading-normal has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5"
    >
      <RadioGroupItem
        value={plan.value}
        id={plan.value}
        aria-labelledby={\`\${plan.value}-name\`}
        aria-describedby={\`\${plan.value}-description\`}
        className="mt-0.5"
      />
      <span className="grid gap-1">
        <span id={\`\${plan.value}-name\`} className="font-medium">{plan.name}</span>
        <span id={\`\${plan.value}-description\`} className="text-muted-foreground">
          {plan.description}
        </span>
      </span>
    </Label>
  ))}
</RadioGroup>`,
      },
      {
        name: "radio-group-horizontal",
        title: "Horizontal",
        description:
          "Set `orientation` for the keyboard and lay the items out in a row. A single item can be disabled.",
        code: `<RadioGroup
  defaultValue="monthly"
  orientation="horizontal"
  aria-label="Billing period"
  className="flex flex-wrap gap-x-6 gap-y-3"
>
  <div className="flex items-center gap-2">
    <RadioGroupItem value="monthly" id="monthly" />
    <Label htmlFor="monthly">Monthly</Label>
  </div>
  <div className="flex items-center gap-2">
    <RadioGroupItem value="yearly" id="yearly" />
    <Label htmlFor="yearly">Yearly</Label>
  </div>
  <div className="flex items-center gap-2">
    <RadioGroupItem value="lifetime" id="lifetime" disabled />
    <Label htmlFor="lifetime">Lifetime (sold out)</Label>
  </div>
</RadioGroup>`,
      },
      {
        name: "radio-group-form",
        title: "In a form",
        description: "With a `name`, the selected value is part of the form data.",
        code: `<form
  onSubmit={(event) => {
    event.preventDefault();
    const region = new FormData(event.currentTarget).get("region");
  }}
>
  <p id="region-label" className="font-medium text-sm">Deploy region</p>
  <RadioGroup name="region" defaultValue="fra1" required aria-labelledby="region-label">
    <div className="flex items-center gap-3">
      <RadioGroupItem value="fra1" id="fra1" />
      <Label htmlFor="fra1">Frankfurt</Label>
    </div>
    <div className="flex items-center gap-3">
      <RadioGroupItem value="sin1" id="sin1" />
      <Label htmlFor="sin1">Singapore</Label>
    </div>
  </RadioGroup>
  <Button type="submit">Deploy</Button>
</form>`,
      },
    ],
  },
  {
    category: "forms",
    item: uiItem({
      name: "switch",
      title: "Switch",
      description:
        "A toggle between on and off that takes effect immediately, built on Radix Switch. Two sizes, RTL-safe, and form-ready.",
      dependencies: ["@radix-ui/react-switch"],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "size",
        type: '"sm" | "default"',
        default: '"default"',
        description: "Size of the track and thumb.",
      },
      {
        name: "checked / defaultChecked / onCheckedChange",
        type: "boolean / boolean / (checked: boolean) => void",
        description: "Controlled and uncontrolled state.",
      },
      {
        name: "name / value",
        type: "string / string",
        default: '— / "on"',
        description: "Submitted with the surrounding form when the switch is on.",
      },
      {
        name: "required",
        type: "boolean",
        default: "false",
        description: "The switch must be on before its form can be submitted.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Prevents interaction and dims the control.",
      },
    ],
    examples: [
      {
        name: "switch-sizes",
        title: "Sizes",
        description: "Use the small switch in dense lists and toolbars.",
        code: `<Switch size="sm" defaultChecked />
<Switch defaultChecked />`,
      },
      {
        name: "switch-settings",
        title: "Settings list",
        description:
          "Label on the left, switch on the right. `aria-describedby` ties the description to the switch.",
        code: `<div className="flex items-center justify-between gap-6 p-4">
  <div className="grid gap-1.5">
    <Label htmlFor="mentions">Mentions</Label>
    <p id="mentions-description" className="text-muted-foreground text-sm">
      Notify me when someone mentions me in a comment.
    </p>
  </div>
  <Switch id="mentions" defaultChecked aria-describedby="mentions-description" />
</div>

<div className="flex items-center justify-between gap-6 p-4">
  <div className="grid gap-1.5">
    <Label htmlFor="security">Security alerts</Label>
    <p id="security-description" className="text-muted-foreground text-sm">
      Required for workspace owners.
    </p>
  </div>
  <Switch id="security" defaultChecked disabled aria-describedby="security-description" />
</div>`,
      },
      {
        name: "switch-controlled",
        title: "Controlled",
        description: "Drive the switch from state to react to changes elsewhere in the UI.",
        code: `const [enabled, setEnabled] = React.useState(false);

<div className="flex items-center justify-between gap-6">
  <Label htmlFor="two-factor">Two-factor authentication</Label>
  <Switch id="two-factor" checked={enabled} onCheckedChange={setEnabled} />
</div>
<p aria-live="polite">{enabled ? "On" : "Off"}</p>`,
      },
    ],
  },
  {
    category: "forms",
    item: uiItem({
      name: "slider",
      title: "Slider",
      description:
        "Picks a number or a range along a track, built on Radix Slider. One thumb per value, horizontal or vertical, with keyboard and RTL support.",
      dependencies: ["@radix-ui/react-slider"],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "value / defaultValue",
        type: "number[]",
        default: "[min]",
        description:
          "Controlled and uncontrolled values. One thumb is rendered per item, so two items make a range.",
      },
      {
        name: "onValueChange / onValueCommit",
        type: "(value: number[]) => void",
        description:
          "Called on every move, and once when the user lets go (use the latter for expensive updates).",
      },
      {
        name: "min / max / step",
        type: "number",
        default: "0 / 100 / 1",
        description: "The limits of the track and the increment between values.",
      },
      {
        name: "minStepsBetweenThumbs",
        type: "number",
        default: "0",
        description: "The smallest gap, in steps, between the thumbs of a range.",
      },
      {
        name: "orientation",
        type: '"horizontal" | "vertical"',
        default: '"horizontal"',
        description: "A vertical slider fills the height of its container (at least 11rem).",
      },
      {
        name: "aria-label / aria-labelledby",
        type: "string",
        description:
          "With one thumb, names the thumb. With several, names the group and each thumb takes its name from `thumbLabels`.",
      },
      {
        name: "thumbLabels",
        type: "readonly string[]",
        default: '"Minimum" / "Maximum" for a range',
        description: "Accessible name of each thumb, in order.",
      },
      {
        name: "inverted",
        type: "boolean",
        default: "false",
        description: "Flips the direction the values run in.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Prevents interaction and dims the slider.",
      },
      {
        name: "name",
        type: "string",
        description: "Submits the value (one field per thumb) with the surrounding form.",
      },
    ],
    examples: [
      {
        name: "slider-range",
        title: "Range",
        description:
          "Pass two values for a range. The label names the group; `thumbLabels` names each thumb.",
        code: `const [range, setRange] = React.useState([200, 650]);

<span id="price-label">Price range</span>
<Slider
  value={range}
  onValueChange={setRange}
  min={0}
  max={1000}
  step={50}
  minStepsBetweenThumbs={1}
  aria-labelledby="price-label"
  thumbLabels={["Minimum price", "Maximum price"]}
/>`,
      },
      {
        name: "slider-steps",
        title: "Min, max, and step",
        description:
          "Values snap to `step` between `min` and `max`. A disabled slider keeps its value but cannot be moved.",
        code: `const [size, setSize] = React.useState([16]);

<span id="size-label">Font size</span>
<Slider
  value={size}
  onValueChange={setSize}
  min={12}
  max={24}
  step={2}
  aria-labelledby="size-label"
/>

<Slider defaultValue={[1.5]} min={1} max={2} step={0.25} disabled aria-label="Line height" />`,
      },
      {
        name: "slider-vertical",
        title: "Vertical",
        description:
          "Give the slider a parent with a height; Up and Down (and Left and Right) move the thumb.",
        code: `<div className="h-44">
  <Slider orientation="vertical" defaultValue={[70]} step={5} aria-label="Bass" />
</div>`,
      },
    ],
  },
  {
    category: "forms",
    item: uiItem({
      name: "toggle",
      title: "Toggle",
      description:
        "A two-state button that stays pressed, built on Radix Toggle. Two variants and three sizes.",
      dependencies: ["@radix-ui/react-toggle", "class-variance-authority"],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "variant",
        type: '"default" | "outline"',
        default: '"default"',
        description: "Visual style: borderless, or outlined like an input.",
      },
      {
        name: "size",
        type: '"sm" | "default" | "lg"',
        default: '"default"',
        description: "Height of the toggle. Icon-only toggles stay square.",
      },
      {
        name: "pressed / defaultPressed / onPressedChange",
        type: "boolean / boolean / (pressed: boolean) => void",
        description: "Controlled and uncontrolled pressed state.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Prevents interaction and dims the toggle.",
      },
      {
        name: "aria-label",
        type: "string",
        description:
          "Required for icon-only toggles. Keep it constant; the pressed state is announced separately.",
      },
    ],
    examples: [
      {
        name: "toggle-variants",
        title: "Variants",
        description: "Default and outline. Icon-only toggles need an `aria-label`.",
        code: `<Toggle aria-label="Bold" defaultPressed>
  <BoldIcon />
</Toggle>

<Toggle variant="outline" aria-label="Italic">
  <ItalicIcon />
</Toggle>`,
      },
      {
        name: "toggle-sizes",
        title: "Sizes",
        description: "Three heights that match Button and Input.",
        code: `<Toggle variant="outline" size="sm"><PinIcon /> Small</Toggle>
<Toggle variant="outline"><PinIcon /> Default</Toggle>
<Toggle variant="outline" size="lg"><PinIcon /> Large</Toggle>`,
      },
      {
        name: "toggle-controlled",
        title: "Controlled and disabled",
        description:
          "Swap the icon with the state, but keep the label the same so the pressed state reads correctly.",
        code: `const [muted, setMuted] = React.useState(false);

<Toggle variant="outline" pressed={muted} onPressedChange={setMuted}>
  {muted ? <MicOffIcon /> : <MicIcon />}
  Mute
</Toggle>

<Toggle variant="outline" disabled>
  <PinIcon /> Pin for everyone
</Toggle>`,
      },
    ],
  },
  {
    category: "forms",
    item: uiItem({
      name: "toggle-group",
      title: "Toggle Group",
      description:
        "Toggles joined into one segmented control, single or multiple choice. Built on Radix ToggleGroup with roving focus; items share the Toggle variants.",
      dependencies: ["@radix-ui/react-toggle-group", "class-variance-authority"],
      registryDependencies: ["@evaui/utils", "@evaui/toggle"],
    }),
    props: [
      {
        name: "type",
        type: '"single" | "multiple"',
        required: true,
        description:
          "ToggleGroup: one item on at a time (announced as a radio group), or any number (a toolbar of pressed buttons).",
      },
      {
        name: "value / defaultValue / onValueChange",
        type: "string | string[] / string | string[] / (value) => void",
        description:
          'ToggleGroup: controlled and uncontrolled state. A string for `type="single"` (empty when nothing is on), an array for `type="multiple"`.',
      },
      {
        name: "variant",
        type: '"default" | "outline"',
        default: '"default"',
        description: "ToggleGroup: visual style applied to every item.",
      },
      {
        name: "size",
        type: '"sm" | "default" | "lg"',
        default: '"default"',
        description: "ToggleGroup: height applied to every item.",
      },
      {
        name: "orientation",
        type: '"horizontal" | "vertical"',
        default: '"horizontal"',
        description:
          "ToggleGroup: stack the items in a column; Up and Down then move between them.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "ToggleGroup / ToggleGroupItem: disable the whole group or a single item.",
      },
      {
        name: "rovingFocus / loop",
        type: "boolean / boolean",
        default: "true / true",
        description:
          "ToggleGroup: arrow-key navigation between items, and whether it wraps at the ends.",
      },
      {
        name: "dir",
        type: '"ltr" | "rtl"',
        description: "ToggleGroup: reading direction. Left and Right swap in RTL.",
      },
      {
        name: "value",
        type: "string",
        required: true,
        description: "ToggleGroupItem: the value this item adds to the group.",
      },
    ],
    examples: [
      {
        name: "toggle-group-single",
        title: "Single choice",
        description:
          'With `type="single"` the pressed item can be un-pressed. Ignore the empty value to always keep one selected.',
        code: `const [view, setView] = React.useState("grid");

<ToggleGroup
  type="single"
  variant="outline"
  value={view}
  onValueChange={(next) => {
    if (next) setView(next);
  }}
  aria-label="View"
>
  <ToggleGroupItem value="list"><ListIcon /> List</ToggleGroupItem>
  <ToggleGroupItem value="grid"><GridIcon /> Grid</ToggleGroupItem>
  <ToggleGroupItem value="board"><BoardIcon /> Board</ToggleGroupItem>
</ToggleGroup>`,
      },
      {
        name: "toggle-group-sizes",
        title: "Sizes",
        description: "`size` on the group applies to every item.",
        code: `<ToggleGroup type="single" variant="outline" size="sm" defaultValue="week" aria-label="Date range">
  <ToggleGroupItem value="day">Day</ToggleGroupItem>
  <ToggleGroupItem value="week">Week</ToggleGroupItem>
  <ToggleGroupItem value="month">Month</ToggleGroupItem>
</ToggleGroup>`,
      },
      {
        name: "toggle-group-vertical",
        title: "Vertical",
        description:
          "A vertical group stacks its items and switches arrow-key navigation to Up and Down. Single items can be disabled.",
        code: `<ToggleGroup
  type="single"
  variant="outline"
  orientation="vertical"
  defaultValue="left"
  aria-label="Text alignment"
>
  <ToggleGroupItem value="left" aria-label="Align left"><AlignLeftIcon /></ToggleGroupItem>
  <ToggleGroupItem value="center" aria-label="Align center"><AlignCenterIcon /></ToggleGroupItem>
  <ToggleGroupItem value="right" aria-label="Align right" disabled><AlignRightIcon /></ToggleGroupItem>
</ToggleGroup>`,
      },
    ],
  },
  {
    category: "forms",
    item: uiItem({
      name: "field",
      title: "Field",
      description:
        "Layout parts for accessible form fields: fieldset, legend, label, description, error, and separator. Form-library agnostic, so it works with native forms, server actions, react-hook-form, and TanStack Form.",
      registryDependencies: ["@evaui/utils", "@evaui/label", "@evaui/separator"],
    }),
    props: [
      {
        name: "orientation",
        type: '"vertical" | "horizontal"',
        default: '"vertical"',
        description:
          "Field: stack the label above the control, or lay them out side by side (checkboxes, switches).",
      },
      {
        name: "invalid",
        type: "boolean",
        default: "false",
        description:
          "Field: sets `data-invalid` and turns the label destructive. Also set `aria-invalid` on the control.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description:
          "Field: sets `data-disabled` and dims the label and description. Also disable the control.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description:
          "FieldSet: natively disables every control inside and dims their labels and descriptions.",
      },
      {
        name: "variant",
        type: '"legend" | "label"',
        default: '"legend"',
        description:
          "FieldLegend: section-heading size, or the size of a field label (for radio and checkbox groups).",
      },
      {
        name: "htmlFor",
        type: "string",
        description: "FieldLabel: the id of the control it names. All Label props are accepted.",
      },
      {
        name: "errors",
        type: "ReadonlyArray<{ message?: string } | null | undefined>",
        description:
          "FieldError: messages to show when it has no children. Duplicates and empty entries are dropped; several messages render as a list; none renders nothing.",
      },
      {
        name: "children",
        type: "React.ReactNode",
        description:
          "FieldError: a custom message (takes precedence over `errors`). FieldSeparator: optional caption centered on the line.",
      },
    ],
    examples: [
      {
        name: "field-validation",
        title: "Validation",
        description:
          "Validate on submit, mark the field and the control invalid, point `aria-describedby` at the error, and move focus to the first invalid control. `FieldError` renders nothing until there is a message.",
        code: `const [errors, setErrors] = React.useState<{ email?: Array<{ message: string }> }>({});

<form
  noValidate
  onSubmit={(event) => {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "");
    setErrors(email.includes("@") ? {} : { email: [{ message: "Enter a complete email address." }] });
  }}
>
  <Field invalid={Boolean(errors.email)}>
    <FieldLabel htmlFor="email">Work email</FieldLabel>
    <Input
      id="email"
      name="email"
      type="email"
      required
      aria-invalid={errors.email ? true : undefined}
      aria-describedby={errors.email ? "email-error" : undefined}
    />
    <FieldError id="email-error" errors={errors.email} />
  </Field>
  <Button type="submit">Create account</Button>
</form>`,
      },
      {
        name: "field-horizontal",
        title: "Horizontal",
        description:
          "For switches and checkboxes. `FieldContent` stacks the label and description beside the control.",
        code: `<Field orientation="horizontal">
  <FieldContent>
    <FieldLabel htmlFor="preview">Preview deployments</FieldLabel>
    <FieldDescription id="preview-description">
      Build a shareable preview for every pull request.
    </FieldDescription>
  </FieldContent>
  <Switch id="preview" defaultChecked aria-describedby="preview-description" />
</Field>

<Field orientation="horizontal">
  <Checkbox id="digest" aria-describedby="digest-description" />
  <FieldContent>
    <FieldLabel htmlFor="digest">Send me a weekly digest</FieldLabel>
    <FieldDescription id="digest-description">
      Deploys, incidents, and usage, every Monday morning.
    </FieldDescription>
  </FieldContent>
</Field>`,
      },
      {
        name: "field-fieldset",
        title: "Fieldsets and separators",
        description:
          "A `FieldSet` names a group of controls with its `FieldLegend`, and `disabled` switches off everything inside. `FieldSeparator` divides groups, with an optional caption.",
        code: `<FieldGroup>
  <FieldSet>
    <FieldLegend id="seats-legend" variant="label">Team size</FieldLegend>
    <FieldDescription>You can change this later from billing.</FieldDescription>
    <RadioGroup name="seats" defaultValue="25" aria-labelledby="seats-legend">
      <Field orientation="horizontal">
        <RadioGroupItem value="5" id="seats-5" />
        <FieldLabel htmlFor="seats-5">Up to 5 seats</FieldLabel>
      </Field>
      <Field orientation="horizontal">
        <RadioGroupItem value="25" id="seats-25" />
        <FieldLabel htmlFor="seats-25">Up to 25 seats</FieldLabel>
      </Field>
    </RadioGroup>
  </FieldSet>
  <FieldSeparator>or</FieldSeparator>
  <FieldSet disabled>
    <FieldLegend variant="label">Join an existing team</FieldLegend>
    <Field>
      <FieldLabel htmlFor="invite">Invite code</FieldLabel>
      <Input id="invite" name="invite" />
    </Field>
  </FieldSet>
</FieldGroup>`,
      },
    ],
  },
  {
    category: "forms",
    item: uiItem({
      name: "select",
      title: "Select",
      description:
        "A button that opens a list of options, built on Radix Select. Typeahead, groups, scroll buttons, collision-aware positioning, and native form support.",
      dependencies: ["@radix-ui/react-select", ...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "value / defaultValue / onValueChange",
        type: "string / string / (value: string) => void",
        description:
          "Select: controlled and uncontrolled selection. An empty string shows the placeholder.",
      },
      {
        name: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "Select: controlled and uncontrolled open state.",
      },
      {
        name: "name / required / disabled",
        type: "string / boolean / boolean",
        description:
          "Select: form field name (a hidden native select submits the value), and native required and disabled behavior.",
      },
      {
        name: "dir",
        type: '"ltr" | "rtl"',
        description: "Select: reading direction of the trigger and the list.",
      },
      {
        name: "size",
        type: '"sm" | "default"',
        default: '"default"',
        description: "SelectTrigger: height of the trigger.",
      },
      {
        name: "placeholder",
        type: "React.ReactNode",
        description: "SelectValue: shown in the trigger while nothing is selected.",
      },
      {
        name: "position",
        type: '"popper" | "item-aligned"',
        default: '"popper"',
        description:
          "SelectContent: anchor the list to the trigger, or overlay the selected item on it like a native menu.",
      },
      {
        name: "side / align / sideOffset",
        type: '"top" | "right" | "bottom" | "left" / "start" | "center" | "end" / number',
        default: '"bottom" / "start" / 4',
        description: "SelectContent: placement against the trigger in popper mode.",
      },
      {
        name: "value",
        type: "string",
        required: true,
        description: "SelectItem: the value of the option. Must not be an empty string.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "SelectItem: the option is shown but cannot be highlighted or selected.",
      },
      {
        name: "textValue",
        type: "string",
        description:
          "SelectItem: the text used for typeahead when the children are not plain text.",
      },
    ],
    examples: [
      {
        name: "select-groups",
        title: "Groups",
        description:
          "Group related options under a `SelectLabel` and divide the groups with a `SelectSeparator`. Long lists scroll, with scroll buttons at the edges.",
        code: `<Select defaultValue="europe/london">
  <SelectTrigger className="w-64" aria-label="Time zone">
    <SelectValue placeholder="Select a time zone" />
  </SelectTrigger>
  <SelectContent className="max-h-72">
    <SelectGroup>
      <SelectLabel>Americas</SelectLabel>
      <SelectItem value="america/new_york">New York (GMT-5)</SelectItem>
      <SelectItem value="america/sao_paulo">São Paulo (GMT-3)</SelectItem>
    </SelectGroup>
    <SelectSeparator />
    <SelectGroup>
      <SelectLabel>Europe and Africa</SelectLabel>
      <SelectItem value="europe/london">London (GMT+0)</SelectItem>
      <SelectItem value="africa/lagos">Lagos (GMT+1)</SelectItem>
    </SelectGroup>
  </SelectContent>
</Select>`,
      },
      {
        name: "select-disabled",
        title: "Disabled options and small size",
        description:
          "Disabled items stay visible but are skipped by the keyboard. `disabled` on `Select` turns off the whole control.",
        code: `<Select defaultValue="fra1">
  <SelectTrigger size="sm" className="w-52" aria-label="Region">
    <SelectValue placeholder="Select a region" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="fra1">Frankfurt</SelectItem>
    <SelectItem value="iad1">Washington, D.C.</SelectItem>
    <SelectItem value="sin1" disabled>Singapore (at capacity)</SelectItem>
  </SelectContent>
</Select>

<Select disabled defaultValue="postgres">
  <SelectTrigger size="sm" aria-label="Database">
    <SelectValue />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="postgres">Postgres 17</SelectItem>
  </SelectContent>
</Select>`,
      },
      {
        name: "select-form",
        title: "In a form",
        description:
          "Connect a Label to the trigger with `htmlFor` / `id` and give the Select a `name`; the value is then part of the form data. Set `aria-invalid` on the trigger to show an error.",
        code: `<form
  onSubmit={(event) => {
    event.preventDefault();
    const topic = new FormData(event.currentTarget).get("topic");
  }}
>
  <div className="grid gap-2">
    <Label htmlFor="topic">Topic</Label>
    <Select name="topic" required>
      <SelectTrigger id="topic" className="w-full" aria-describedby="topic-hint">
        <SelectValue placeholder="What do you need help with?" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="billing">Billing and invoices</SelectItem>
        <SelectItem value="bug">Something is broken</SelectItem>
        <SelectItem value="feature">Feature request</SelectItem>
      </SelectContent>
    </Select>
    <p id="topic-hint" className="text-muted-foreground text-sm">
      We reply within one business day.
    </p>
  </div>
  <Button type="submit">Send request</Button>
</form>`,
      },
    ],
  },
  {
    category: "forms",
    item: uiItem({
      name: "rating",
      title: "Rating",
      description:
        "A star rating to pick or display, with half steps, hover preview, and a custom icon. Hand-rolled on the WAI-ARIA radio group pattern, with no extra dependency.",
      dependencies: [...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "value / defaultValue / onValueChange",
        type: "number / number / (value: number) => void",
        default: "— / 0 / —",
        description: "Controlled and uncontrolled rating, from 0 (empty) to `max`.",
      },
      {
        name: "max",
        type: "number",
        default: "5",
        description: "Number of icons.",
      },
      {
        name: "allowHalf",
        type: "boolean",
        default: "false",
        description: "Let the user pick half steps. Each icon then holds two options.",
      },
      {
        name: "allowClear",
        type: "boolean",
        default: "false",
        description: "Activating the current rating again (click, Space, or Enter) resets it to 0.",
      },
      {
        name: "readOnly",
        type: "boolean",
        default: "false",
        description:
          'Display only: a single `role="img"` labelled like "4 out of 5 stars". Shows any fraction, such as 4.3.',
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Prevents interaction, dims the rating, and leaves it out of form data.",
      },
      {
        name: "size",
        type: '"sm" | "default" | "lg"',
        default: '"default"',
        description: "Size of the icons: 16, 20, or 28 pixels.",
      },
      {
        name: "name",
        type: "string",
        description:
          "Renders a hidden input so the value submits with a native form, and resets with it.",
      },
      {
        name: "icon",
        type: "React.ReactNode",
        default: "a star",
        description:
          "Replaces the star. An SVG that draws with `currentColor` works best; it is outlined when empty and filled when selected.",
      },
      {
        name: "getItemLabel",
        type: "(value: number) => string",
        default: '"1 star", "2 stars", …',
        description: "Accessible name of each option, for translation or a custom icon.",
      },
      {
        name: "aria-label / aria-labelledby",
        type: "string",
        default: '"Rating"',
        description:
          "Names the group. With `readOnly`, `aria-label` replaces the generated description of the value.",
      },
      {
        name: "className",
        type: "string",
        description:
          "Set a text color to recolor the selected icons, e.g. `text-amber-500`. Unselected icons stay muted.",
      },
    ],
    examples: [
      {
        name: "rating-half",
        title: "Half steps and clearing",
        description:
          "`allowHalf` splits every star into two options; `allowClear` lets the current rating be picked again to reset it.",
        code: `const [value, setValue] = React.useState(3.5);

<Rating
  value={value}
  onValueChange={setValue}
  allowHalf
  allowClear
  size="lg"
  aria-label="Documentation quality"
/>`,
      },
      {
        name: "rating-read-only",
        title: "Read-only",
        description:
          "For displaying a score. Fractions are drawn precisely and the whole control is announced once, as an image.",
        code: `<Rating value={4.3} readOnly size="lg" />
<Rating value={5} readOnly size="sm" />`,
      },
      {
        name: "rating-form",
        title: "In a form, with a custom icon",
        description:
          "With a `name`, the rating is part of the form data and resets with the form. `getItemLabel` renames the options to match the icon.",
        code: `<form
  onSubmit={(event) => {
    event.preventDefault();
    const score = Number(new FormData(event.currentTarget).get("score"));
  }}
>
  <span id="score-label">How much did you enjoy the workshop?</span>
  <Rating
    name="score"
    allowClear
    icon={<HeartIcon />}
    aria-labelledby="score-label"
    getItemLabel={(value) => (value === 1 ? "1 heart" : \`\${value} hearts\`)}
  />
  <Button type="submit">Send feedback</Button>
  <Button type="reset" variant="ghost">Reset</Button>
</form>`,
      },
    ],
  },
];
