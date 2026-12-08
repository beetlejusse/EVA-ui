"use client";

import { MinusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { OTPInput, OTPInputContext } from "input-otp";
import * as React from "react";

import { cn } from "@/lib/utils";

export type InputOTPProps = React.ComponentPropsWithoutRef<typeof OTPInput>;

/**
 * A one-time-code field built on input-otp: one real `<input>` stretched over
 * a row of decorative slots, so typing, paste, autofill and password managers
 * behave natively.
 *
 * Every native input prop, `aria-invalid` and `disabled` included, goes to
 * that input, and the ref points at it. Give it a name with a `Label` or
 * `aria-label`. `maxLength` sets the number of characters and `pattern`
 * restricts them. Slots always run left to right, as codes do.
 */
const InputOTP = React.forwardRef<React.ComponentRef<typeof OTPInput>, InputOTPProps>(
  ({ className, containerClassName, ...props }, ref) => (
    <OTPInput
      ref={ref}
      data-slot="input-otp"
      containerClassName={cn(
        "group/input-otp flex items-center gap-2 [direction:ltr] has-[:disabled]:opacity-50",
        containerClassName
      )}
      className={cn("disabled:cursor-not-allowed", className)}
      {...props}
    />
  )
);
InputOTP.displayName = "InputOTP";

export type InputOTPGroupProps = React.HTMLAttributes<HTMLDivElement>;

/** A run of joined slots. Hidden from assistive tech: the input carries the value. */
const InputOTPGroup = React.forwardRef<HTMLDivElement, InputOTPGroupProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      aria-hidden="true"
      data-slot="input-otp-group"
      className={cn("flex items-center", className)}
      {...props}
    />
  )
);
InputOTPGroup.displayName = "InputOTPGroup";

export interface InputOTPSlotProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Zero-based position of the character this slot displays. */
  index: number;
}

/**
 * One character cell. It shows a ring while it is the active position, a
 * blinking caret when that position is empty, and the destructive color when
 * the input has `aria-invalid`.
 */
const InputOTPSlot = React.forwardRef<HTMLDivElement, InputOTPSlotProps>(
  ({ index, className, ...props }, ref) => {
    const slot = React.useContext(OTPInputContext)?.slots?.[index];
    const isActive = slot?.isActive ?? false;

    return (
      <div
        ref={ref}
        data-slot="input-otp-slot"
        data-active={isActive}
        className={cn(
          "relative flex size-9 items-center justify-center border-input border-y border-r bg-transparent text-sm tabular-nums shadow-xs outline-none transition-[color,box-shadow] first:rounded-l-md first:border-l last:rounded-r-md dark:bg-input/30",
          "data-[active=true]:z-10 data-[active=true]:border-ring data-[active=true]:ring-[3px] data-[active=true]:ring-ring/50",
          "group-has-[[aria-invalid=true]]/input-otp:border-destructive group-has-[[aria-invalid=true]]/input-otp:data-[active=true]:ring-destructive/20",
          className
        )}
        {...props}
      >
        {slot?.char ?? <span className="text-muted-foreground">{slot?.placeholderChar}</span>}
        {slot?.hasFakeCaret ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="h-4 w-px animate-caret-blink bg-foreground motion-reduce:animate-none" />
          </div>
        ) : null}
      </div>
    );
  }
);
InputOTPSlot.displayName = "InputOTPSlot";

export type InputOTPSeparatorProps = React.HTMLAttributes<HTMLDivElement>;

/** A decorative divider between groups. */
const InputOTPSeparator = React.forwardRef<HTMLDivElement, InputOTPSeparatorProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      aria-hidden="true"
      data-slot="input-otp-separator"
      className={cn(
        "text-muted-foreground [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0",
        className
      )}
      {...props}
    >
      {children ?? <HugeiconsIcon icon={MinusSignIcon} strokeWidth={2} />}
    </div>
  )
);
InputOTPSeparator.displayName = "InputOTPSeparator";

export { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot };
