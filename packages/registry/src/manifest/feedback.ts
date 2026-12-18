import { HUGEICONS_DEPS, type RegistryEntry, uiItem } from "./define";

/**
 * Components that tell the user what is happening: alerts, toasts, progress,
 * loading placeholders, and the file field that reports what it accepted.
 */
export const feedbackEntries: RegistryEntry[] = [
  {
    category: "feedback",
    item: uiItem({
      name: "alert",
      title: "Alert",
      description:
        "A callout for a message that needs attention, with five variants and slots for an icon, a title, a description, and a trailing action. Pure markup, so it works in server components.",
      dependencies: ["class-variance-authority"],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "variant",
        type: '"default" | "destructive" | "success" | "warning" | "info"',
        default: '"default"',
        description: "Alert: visual style. The icon and text take the variant color.",
      },
      {
        name: "role",
        type: "React.AriaRole",
        default: '"alert"',
        description:
          'Alert: `alert` interrupts screen readers when the alert is inserted, which suits errors and urgent messages. For a static, non-urgent callout pass `role="status"` or `role="note"`.',
      },
      {
        name: "children",
        type: "React.ReactNode",
        description:
          "Alert: an optional leading <svg> icon, then AlertTitle, AlertDescription, and AlertAction. Either text part can be used alone.",
      },
      {
        name: "AlertAction",
        type: "React.HTMLAttributes<HTMLDivElement>",
        description:
          "A trailing slot for a button or link, vertically centered beside the text. Place it last.",
      },
      {
        name: "...props",
        type: "React.HTMLAttributes<HTMLDivElement>",
        description: "Every part forwards native div attributes and a ref.",
      },
    ],
    examples: [
      {
        name: "alert-variants",
        title: "Variants",
        description:
          "One neutral style and four status colors. Say what happened in the text; the color only reinforces it.",
        code: `<Alert variant="success">
  <CheckCircleIcon />
  <AlertTitle>Domain verified</AlertTitle>
  <AlertDescription>evaui.dev now points to this project.</AlertDescription>
</Alert>

<Alert variant="warning">…</Alert>
<Alert variant="info">…</Alert>
<Alert variant="destructive">…</Alert>`,
      },
      {
        name: "alert-action",
        title: "With an action",
        description:
          "AlertAction takes the trailing column and stays centered, whether the alert has one line or several.",
        code: `<Alert variant="info">
  <InfoIcon />
  <AlertTitle>Update available</AlertTitle>
  <AlertDescription>Version 0.2.0 is ready. Restart to finish installing it.</AlertDescription>
  <AlertAction>
    <Button size="sm" variant="outline">Restart</Button>
  </AlertAction>
</Alert>`,
      },
      {
        name: "alert-live",
        title: "Announced when it appears",
        description:
          'Rendered in response to an action, the default `role="alert"` reads the message out immediately. The static alerts above use `role="status"` instead.',
        code: `const [failed, setFailed] = React.useState(false);

<Button onClick={() => setFailed(true)}>Save changes</Button>

{failed ? (
  <Alert variant="destructive">
    <ErrorIcon />
    <AlertTitle>Your changes were not saved</AlertTitle>
    <AlertDescription>The connection dropped. Check your network and try again.</AlertDescription>
    <AlertAction>
      <Button size="sm" variant="outline" onClick={() => setFailed(false)}>
        Dismiss
      </Button>
    </AlertAction>
  </Alert>
) : null}`,
      },
    ],
  },
  {
    category: "feedback",
    item: uiItem({
      name: "sonner",
      title: "Sonner",
      description:
        "Toast notifications: a Toaster themed with evaui tokens and HugeIcons, plus the toast() function, built on Sonner. No theme provider required.",
      dependencies: ["sonner", ...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "theme",
        type: '"light" | "dark" | "system"',
        default: '"system"',
        description:
          "Toaster: the toast surface follows your theme tokens either way; this only steers the colors Sonner picks itself (`richColors`, `invert`). With class-based dark mode, pass the resolved theme.",
      },
      {
        name: "position",
        type: '"top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right"',
        default: '"bottom-right"',
        description: "Toaster: the corner or edge toasts stack from.",
      },
      {
        name: "richColors",
        type: "boolean",
        default: "false",
        description:
          "Toaster: tint success, info, warning, and error toasts with Sonner's own palette.",
      },
      {
        name: "closeButton",
        type: "boolean",
        default: "false",
        description: "Toaster: show a close button on every toast.",
      },
      {
        name: "duration",
        type: "number",
        default: "4000",
        description:
          "Toaster: milliseconds a toast stays up. Hovering the stack pauses the timers.",
      },
      {
        name: "id",
        type: "string",
        description:
          "Toaster: name this viewport. It then shows only toasts sent with a matching `toasterId`, so several toasters can coexist.",
      },
      {
        name: "icons",
        type: "{ success?, info?, warning?, error?, loading?, close? }",
        description: "Toaster: replace any of the default HugeIcons glyphs.",
      },
      {
        name: "toastOptions",
        type: "ToastOptions",
        description:
          "Toaster: defaults for every toast. `classNames` are merged over the themed classes; because Sonner's stylesheet is unlayered, color overrides need the `!` modifier.",
      },
      {
        name: "toast(message, options?)",
        type: "(message: React.ReactNode, options?: ExternalToast) => string | number",
        description:
          "Show a toast. Options include `description`, `action`, `cancel`, `duration`, `id`, and `toasterId`. Also `toast.success`, `.error`, `.warning`, `.info`, `.loading`, `.promise`, `.custom`, and `.dismiss`.",
      },
    ],
    examples: [
      {
        name: "sonner-types",
        title: "Types",
        description: "Each type gets its own icon, tinted with the matching status color.",
        code: `toast.success("Changes saved");
toast.error("Could not save changes", {
  description: "The connection dropped. Try again.",
});
toast.warning("Your session expires in 5 minutes");
toast.info("Version 0.2.0 is ready to install");`,
      },
      {
        name: "sonner-action",
        title: "Description and action",
        description:
          "An action button closes the toast after running. Keep the label short, and never make a toast the only way to reach an action.",
        code: `toast("Project archived", {
  description: "evaui-docs moved to the archive. It is deleted after 30 days.",
  action: {
    label: "Undo",
    onClick: () => toast.success("Project restored"),
  },
});`,
      },
      {
        name: "sonner-promise",
        title: "Promise",
        description:
          "One toast that follows a promise from loading to success or error, updating in place.",
        code: `toast.promise(deploy(), {
  loading: "Deploying to production…",
  success: (deployment) => \`Deployed to \${deployment.url}\`,
  error: "Deployment failed",
});`,
      },
    ],
  },
  {
    category: "feedback",
    item: uiItem({
      name: "progress",
      title: "Progress",
      description:
        "A progress bar and a progress ring for measured and indeterminate tasks, built on Radix Progress. Clamps out-of-range values, mirrors in RTL, and swaps motion for a fade when reduced motion is requested.",
      dependencies: ["@radix-ui/react-progress"],
      registryDependencies: ["@evaui/utils"],
      css: {
        "@keyframes progress-indeterminate": {
          from: { transform: "translateX(-100%)" },
          to: { transform: "translateX(250%)" },
        },
      },
    }),
    props: [
      {
        name: "value",
        type: "number | null",
        description:
          "Progress / ProgressCircle: how far along the task is, from 0 to `max`. Leave it null or undefined for the indeterminate, looping state. Out-of-range values are clamped.",
      },
      {
        name: "max",
        type: "number",
        default: "100",
        description: "Progress / ProgressCircle: the value that means complete.",
      },
      {
        name: "getValueLabel",
        type: "(value: number, max: number) => string",
        description:
          "Progress / ProgressCircle: the text screen readers announce for the value. Defaults to a rounded percentage.",
      },
      {
        name: "aria-label / aria-labelledby",
        type: "string",
        required: true,
        description:
          "Progress / ProgressCircle: the accessible name, saying what is progressing. A progressbar without one is announced as just a number.",
      },
      {
        name: "size",
        type: "number",
        default: "48",
        description: "ProgressCircle: diameter of the ring, in pixels.",
      },
      {
        name: "thickness",
        type: "number",
        default: "4",
        description: "ProgressCircle: stroke width of the ring, in pixels.",
      },
      {
        name: "children",
        type: "React.ReactNode",
        description:
          'ProgressCircle: a visual label centered in the ring, e.g. "64%". It is not the accessible name.',
      },
      {
        name: "className",
        type: "string",
        description:
          "Both are drawn in the current text color (`text-primary` by default): recolor with a `text-*` class, resize the bar with `h-*`.",
      },
    ],
    examples: [
      {
        name: "progress-indeterminate",
        title: "Indeterminate",
        description:
          "With no value the bar loops. Use it when you cannot measure how long the task will take.",
        code: `<span id="sync-label">Syncing the registry…</span>
<Progress aria-labelledby="sync-label" />`,
      },
      {
        name: "progress-steps",
        title: "Custom max and value text",
        description:
          "Count in your own units with `max`, and tell screen readers what the number means with `getValueLabel`.",
        code: `<Progress
  value={step}
  max={4}
  aria-label="Setup progress"
  getValueLabel={(value, max) => \`Step \${value} of \${max}\`}
/>`,
      },
      {
        name: "progress-circle",
        title: "Circle",
        description:
          "A ring with the same contract. Children are centered inside it, `size` and `thickness` are in pixels, and without a value it spins.",
        code: `<ProgressCircle value={64} aria-label="Storage used">
  64%
</ProgressCircle>

<ProgressCircle value={3} max={5} size={72} thickness={6} aria-label="Onboarding">
  <span className="text-sm">3/5</span>
</ProgressCircle>

<ProgressCircle value={100} aria-label="Build" className="text-emerald-700 dark:text-emerald-400">
  <CheckIcon className="size-5" />
</ProgressCircle>

<ProgressCircle size={32} thickness={3} aria-label="Loading" />`,
      },
    ],
  },
  {
    category: "feedback",
    item: uiItem({
      name: "skeleton",
      title: "Skeleton",
      description:
        "A pulsing placeholder that holds the shape of content while it loads. A single styled div, so it works in server components and Suspense fallbacks.",
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "className",
        type: "string",
        description:
          "Size and shape of the placeholder, e.g. `h-4 w-40` for a line of text or `size-12 rounded-full` for an avatar.",
      },
      {
        name: "aria-hidden",
        type: "boolean",
        description:
          'The skeleton has no role or text. Mark the region that is loading with `aria-busy="true"` and give it a visually hidden "Loading…" label; hide groups of skeletons that would be read as empty elements.',
      },
      {
        name: "...props",
        type: "React.HTMLAttributes<HTMLDivElement>",
        description: "All native div attributes are forwarded.",
      },
    ],
    examples: [
      {
        name: "skeleton-card",
        title: "Card",
        description: "Mirror the layout of the real card so nothing shifts when it arrives.",
        code: `<div aria-busy="true" className="grid gap-4 rounded-lg border bg-card p-4">
  <span className="sr-only">Loading article…</span>
  <Skeleton className="aspect-video w-full" />
  <div className="grid gap-2">
    <Skeleton className="h-5 w-2/3" />
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-4 w-5/6" />
  </div>
  <Skeleton className="h-9 w-28" />
</div>`,
      },
      {
        name: "skeleton-list",
        title: "List rows",
        description: "Vary the line widths a little so the rows read as content, not as a grid.",
        code: `<ul aria-busy="true" className="divide-y rounded-lg border bg-card">
  {rows.map((width) => (
    <li key={width} className="flex items-center gap-3 p-3">
      <Skeleton className="size-9 rounded-full" />
      <div className="grid flex-1 gap-1.5">
        <Skeleton className={cn("h-4", width)} />
        <Skeleton className="h-3 w-24" />
      </div>
      <Skeleton className="h-5 w-14 rounded-full" />
    </li>
  ))}
</ul>`,
      },
      {
        name: "skeleton-loaded",
        title: "Swapping in the content",
        description:
          "Toggle `aria-busy` on the region as the data arrives, so assistive tech waits and then reads the result.",
        code: `<div aria-busy={loading} aria-live="polite" className="flex items-center gap-4">
  {loading ? (
    <>
      <span className="sr-only">Loading profile…</span>
      <Skeleton className="size-12 rounded-full" />
      <div className="grid flex-1 gap-2">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-36" />
      </div>
    </>
  ) : (
    <Profile user={user} />
  )}
</div>`,
      },
    ],
  },
  {
    category: "feedback",
    item: uiItem({
      name: "spinner",
      title: "Spinner",
      description:
        "An indeterminate loading indicator: a spinning HugeIcons glyph that inherits the text color, is sized with a class, and is announced as a status.",
      dependencies: [...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "className",
        type: "string",
        default: '"size-4"',
        description: "Size with `size-*` and color with `text-*`; it inherits the text color.",
      },
      {
        name: "aria-label",
        type: "string",
        default: '"Loading"',
        description: "What screen readers announce. Say what is loading when you can.",
      },
      {
        name: "aria-hidden",
        type: "boolean",
        description:
          "Set it when visible text beside the spinner already says what is loading, so it is not announced twice.",
      },
      {
        name: "role",
        type: "React.AriaRole",
        default: '"status"',
        description: "Announced politely when the spinner appears.",
      },
      {
        name: "strokeWidth",
        type: "number",
        default: "2",
        description: "Weight of the glyph.",
      },
      {
        name: "...props",
        type: "React.SVGAttributes<SVGSVGElement>",
        description: "All native svg attributes are forwarded.",
      },
    ],
    examples: [
      {
        name: "spinner-sizes",
        title: "Sizes",
        description: "Any `size-*` class works, and `text-*` sets the color.",
        code: `<Spinner className="size-3" />
<Spinner />
<Spinner className="size-6" />
<Spinner className="size-8 text-primary" />`,
      },
      {
        name: "spinner-button",
        title: "In a button",
        description:
          "Disable the button while it works and hide the spinner from assistive tech: the label already says what is happening.",
        code: `<Button disabled={saving} onClick={save}>
  {saving ? <Spinner aria-hidden="true" /> : null}
  {saving ? "Saving…" : "Save changes"}
</Button>`,
      },
      {
        name: "spinner-text",
        title: "With visible text",
        description:
          "Put the status role on the wrapper so the text is what gets announced, and hide the spinner itself.",
        code: `<p role="status" className="flex items-center gap-2 text-muted-foreground text-sm">
  <Spinner aria-hidden="true" />
  Loading your workspace…
</p>`,
      },
    ],
  },
  {
    category: "forms",
    item: uiItem({
      name: "file-upload",
      title: "File Upload",
      description:
        "A composable file field: a keyboard-operable dropzone, a trigger button, and a file list with image previews. Validates type, size, and count, submits with native forms, and needs no extra dependency.",
      dependencies: ["@radix-ui/react-slot", ...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils"],
    }),
    props: [
      {
        name: "value / defaultValue / onValueChange",
        type: "File[] / File[] / (files: File[]) => void",
        description: "FileUpload: the selected files, controlled or uncontrolled.",
      },
      {
        name: "accept",
        type: "string",
        description:
          'FileUpload: accepted types, as in the native attribute: extensions (".pdf"), MIME types ("text/plain"), and wildcards ("image/*"), comma-separated.',
      },
      {
        name: "multiple",
        type: "boolean",
        default: "false",
        description:
          "FileUpload: allow more than one file. Without it a new file replaces the current one.",
      },
      {
        name: "maxFiles",
        type: "number",
        description: "FileUpload: the most files the list may hold. Only applies with `multiple`.",
      },
      {
        name: "maxSize",
        type: "number",
        description: "FileUpload: the largest accepted file, in bytes.",
      },
      {
        name: "onFileReject",
        type: '(file: File, reason: "type" | "size" | "count") => void',
        description:
          "FileUpload: called once for every file that fails validation. Rejected files never enter the list; picking a file that is already selected is ignored silently.",
      },
      {
        name: "name",
        type: "string",
        description:
          "FileUpload: field name. The hidden native input mirrors the list, so the files submit with the surrounding form and a form reset clears them.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "FileUpload: block picking, dropping, and removing.",
      },
      {
        name: "data-dragging",
        type: "attribute",
        description:
          "FileUploadDropzone: present while a file is dragged over it. Style it with `data-[dragging]:`. The dropzone is a button named by its content; do not nest buttons or links in it.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description: "FileUploadTrigger: open the picker from your own element, e.g. a Button.",
      },
      {
        name: "children",
        type: "React.ReactNode",
        description:
          "FileUploadList: omit to get a row with a delete button for every file, or render FileUploadItem rows yourself. The list renders nothing while empty.",
      },
      {
        name: "file",
        type: "File",
        required: true,
        description:
          "FileUploadItem: the file to show. Renders a thumbnail for images, the name, and the size; children go at the end of the row.",
      },
      {
        name: "FileUploadItemDelete",
        type: "React.ButtonHTMLAttributes<HTMLButtonElement>",
        description:
          'Removes its row\'s file. Named "Remove <file name>" for assistive tech; children replace the icon.',
      },
    ],
    examples: [
      {
        name: "file-upload-images",
        title: "Images with validation",
        description:
          "Restrict the type and size, keep the list in state, and show why a file was turned away.",
        code: `const [files, setFiles] = React.useState<File[]>([]);
const [rejections, setRejections] = React.useState<string[]>([]);
const clearRejections = () => setRejections([]);

<FileUpload
  value={files}
  onValueChange={setFiles}
  accept="image/*"
  multiple
  maxFiles={4}
  maxSize={2 * 1024 * 1024}
  onFileReject={(file, reason) =>
    setRejections((current) => [...current, \`\${file.name} \${reasons[reason]}.\`])
  }
>
  <FileUploadDropzone onClick={clearRejections} onDrop={clearRejections}>
    <ImageIcon />
    <span className="font-medium">Add product photos</span>
    <span className="text-muted-foreground text-xs">Up to 4 images, 2 MB each</span>
  </FileUploadDropzone>
  <div role="alert" className="text-destructive text-sm empty:hidden">
    {rejections.map((message) => (
      <p key={message}>{message}</p>
    ))}
  </div>
  <FileUploadList>
    {files.map((file) => (
      <FileUploadItem key={file.name} file={file}>
        <FileUploadItemDelete />
      </FileUploadItem>
    ))}
  </FileUploadList>
</FileUpload>`,
      },
      {
        name: "file-upload-trigger",
        title: "Trigger button",
        description:
          "Skip the dropzone for a compact field. With a `name`, the files submit with the form.",
        code: `<FileUpload multiple accept=".pdf,.doc,.docx,text/plain" maxSize={10 * 1024 * 1024} name="attachments">
  <FileUploadTrigger asChild>
    <Button variant="outline">
      <AttachmentIcon />
      Attach files
    </Button>
  </FileUploadTrigger>
  <FileUploadList />
</FileUpload>`,
      },
    ],
  },
];
