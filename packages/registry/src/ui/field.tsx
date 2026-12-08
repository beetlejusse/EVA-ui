import * as React from "react";

import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

function isEmptyNode(node: React.ReactNode) {
  return node === undefined || node === null || node === false || node === "";
}

export type FieldSetProps = React.FieldsetHTMLAttributes<HTMLFieldSetElement>;

/**
 * Groups related fields under one caption. A native `<fieldset>`, so
 * assistive tech announces the `FieldLegend` with every control inside, and
 * `disabled` switches off all of them at once (and dims their labels).
 */
const FieldSet = React.forwardRef<HTMLFieldSetElement, FieldSetProps>(
  ({ className, disabled, ...props }, ref) => (
    <fieldset
      ref={ref}
      data-slot="field-set"
      data-disabled={disabled ? "true" : undefined}
      disabled={disabled}
      className={cn("group flex min-w-0 flex-col gap-6", className)}
      {...props}
    />
  )
);
FieldSet.displayName = "FieldSet";

export interface FieldLegendProps extends React.HTMLAttributes<HTMLLegendElement> {
  /** `legend` for a section heading, `label` to match the size of a field label. */
  variant?: "legend" | "label";
}

/** The caption of a `FieldSet`. Must be its first child. */
const FieldLegend = React.forwardRef<HTMLLegendElement, FieldLegendProps>(
  ({ className, variant = "legend", ...props }, ref) => (
    <legend
      ref={ref}
      data-slot="field-legend"
      data-variant={variant}
      className={cn(
        "mb-3 font-medium text-foreground data-[variant=label]:text-sm data-[variant=legend]:text-base",
        "group-data-[disabled=true]:opacity-50",
        className
      )}
      {...props}
    />
  )
);
FieldLegend.displayName = "FieldLegend";

/** A vertical stack of fields with consistent spacing. */
const FieldGroup = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="field-group"
      className={cn("flex w-full flex-col gap-6", className)}
      {...props}
    />
  )
);
FieldGroup.displayName = "FieldGroup";

export interface FieldProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Stack the label above the control, or lay them out side by side. */
  orientation?: "vertical" | "horizontal";
  /** Mark the field as failing validation: sets `data-invalid` and colors its label. */
  invalid?: boolean;
  /** Mark the field as disabled: sets `data-disabled` and dims its label and description. */
  disabled?: boolean;
}

/**
 * One form field: a label, a control, and optional help and error text.
 *
 * Purely structural, so it works with native forms, server actions, and any
 * form library. It does not wire ids for you: connect `FieldLabel` to the
 * control with `htmlFor` / `id`, point the control at its `FieldDescription`
 * and `FieldError` with `aria-describedby`, and set `aria-invalid` on the
 * control itself. `invalid` and `disabled` only style the field (the label
 * turns destructive or dims); the control keeps its own attributes.
 */
const Field = React.forwardRef<HTMLDivElement, FieldProps>(
  ({ className, orientation = "vertical", invalid = false, disabled = false, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="field"
      data-orientation={orientation}
      data-invalid={invalid ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      className={cn(
        "group flex w-full min-w-0",
        orientation === "vertical"
          ? "flex-col gap-2"
          : "flex-row items-center gap-3 has-[>[data-slot=field-content]]:items-start has-[>[data-slot=field-content]]:[&>[role=checkbox]]:mt-px has-[>[data-slot=field-content]]:[&>[role=radio]]:mt-px",
        className
      )}
      {...props}
    />
  )
);
Field.displayName = "Field";

/**
 * Stacks a label and its description beside the control of a horizontal
 * `Field`, and takes the remaining width.
 */
const FieldContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="field-content"
      className={cn("flex min-w-0 flex-1 flex-col gap-1.5 leading-snug", className)}
      {...props}
    />
  )
);
FieldContent.displayName = "FieldContent";

export type FieldLabelProps = React.ComponentPropsWithoutRef<typeof Label>;

/**
 * The label of a field. Wraps `Label`, so pass `htmlFor` to name the control.
 * It turns destructive in an invalid `Field` and dims in a disabled one.
 */
const FieldLabel = React.forwardRef<React.ComponentRef<typeof Label>, FieldLabelProps>(
  ({ className, ...props }, ref) => (
    <Label
      ref={ref}
      data-slot="field-label"
      className={cn("w-fit leading-snug group-data-[invalid=true]:text-destructive", className)}
      {...props}
    />
  )
);
FieldLabel.displayName = "FieldLabel";

/**
 * Help text for a field. Give it an `id` and reference that id from the
 * control with `aria-describedby` so it is announced with the control.
 */
const FieldDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    data-slot="field-description"
    className={cn(
      "text-muted-foreground text-sm leading-normal group-data-[disabled=true]:opacity-50",
      "[[data-slot=field-legend]+&]:-mt-1.5",
      "[&>a:hover]:text-foreground [&>a]:underline [&>a]:underline-offset-4",
      className
    )}
    {...props}
  />
));
FieldDescription.displayName = "FieldDescription";

export interface FieldErrorProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Validation errors to show when there are no children, in the shape form
   * libraries produce. Empty and duplicate messages are dropped.
   */
  errors?: ReadonlyArray<{ message?: string } | null | undefined>;
}

/**
 * The validation message of a field, announced as soon as it appears
 * (`role="alert"`).
 *
 * Renders its children, or else the messages in `errors` (a list when there
 * are several). Renders nothing when both are empty, so it can stay in the
 * tree. Give it an `id` and reference it from the control with
 * `aria-describedby`.
 */
const FieldError = React.forwardRef<HTMLDivElement, FieldErrorProps>(
  ({ className, children, errors, ...props }, ref) => {
    let content: React.ReactNode = children;

    if (isEmptyNode(content)) {
      const messages = [
        ...new Set(
          (errors ?? [])
            .map((error) => error?.message)
            .filter((message): message is string => Boolean(message))
        ),
      ];
      content =
        messages.length > 1 ? (
          <ul className="ms-4 flex list-disc flex-col gap-1">
            {messages.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        ) : (
          messages[0]
        );
    }

    if (isEmptyNode(content)) return null;

    return (
      <div
        ref={ref}
        role="alert"
        data-slot="field-error"
        className={cn("font-normal text-destructive text-sm", className)}
        {...props}
      >
        {content}
      </div>
    );
  }
);
FieldError.displayName = "FieldError";

/**
 * A divider between fields or groups of fields. With children it becomes a
 * centered caption between two lines, e.g. "or". The lines are decorative.
 */
const FieldSeparator = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="field-separator"
      className={cn("flex w-full items-center gap-3 text-muted-foreground text-sm", className)}
      {...props}
    >
      <Separator className="flex-1" />
      {isEmptyNode(children) ? null : (
        <>
          <span data-slot="field-separator-content">{children}</span>
          <Separator className="flex-1" />
        </>
      )}
    </div>
  )
);
FieldSeparator.displayName = "FieldSeparator";

export {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
};
