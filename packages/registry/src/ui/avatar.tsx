"use client";

import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { type VariantProps, cva } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

type AvatarSize = "sm" | "default" | "lg";

/** Lets every `Avatar` inside an `AvatarGroup` pick up the size of the group. */
const AvatarGroupContext = React.createContext<{ size: AvatarSize | undefined } | null>(null);

const avatarVariants = cva("group/avatar relative flex shrink-0 select-none rounded-full", {
  variants: {
    size: {
      sm: "size-6 text-xs",
      default: "size-8 text-sm",
      lg: "size-10 text-base",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

export interface AvatarProps extends React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root> {
  /** Diameter preset. Defaults to the size of the surrounding `AvatarGroup`, if any. */
  size?: AvatarSize;
}

/**
 * A picture or initials that stand for a person or a team, built on Radix
 * Avatar.
 *
 * Put an `AvatarImage` and an `AvatarFallback` inside: the fallback shows
 * until the image has loaded, and stays if it fails. When the name is not in
 * the surrounding text, name the avatar itself (`role="img"` with an
 * `aria-label`, or an `alt` on the image); otherwise leave the `alt` empty so
 * the name is not read twice.
 */
const Avatar = React.forwardRef<React.ComponentRef<typeof AvatarPrimitive.Root>, AvatarProps>(
  ({ className, size: sizeProp, ...props }, ref) => {
    const group = React.useContext(AvatarGroupContext);
    const size = sizeProp ?? group?.size ?? "default";
    return (
      <AvatarPrimitive.Root
        ref={ref}
        data-slot="avatar"
        data-size={size}
        className={cn(avatarVariants({ size }), className)}
        {...props}
      />
    );
  }
);
Avatar.displayName = "Avatar";

export type AvatarImageProps = React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>;

const AvatarImage = React.forwardRef<
  React.ComponentRef<typeof AvatarPrimitive.Image>,
  AvatarImageProps
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Image
    ref={ref}
    data-slot="avatar-image"
    className={cn("aspect-square size-full rounded-full object-cover", className)}
    {...props}
  />
));
AvatarImage.displayName = "AvatarImage";

export type AvatarFallbackProps = React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback>;

const AvatarFallback = React.forwardRef<
  React.ComponentRef<typeof AvatarPrimitive.Fallback>,
  AvatarFallbackProps
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Fallback
    ref={ref}
    data-slot="avatar-fallback"
    className={cn(
      "flex size-full items-center justify-center overflow-hidden rounded-full bg-muted font-medium text-muted-foreground [&_svg:not([class*='size-'])]:size-[1em] [&_svg]:pointer-events-none [&_svg]:shrink-0",
      className
    )}
    {...props}
  />
));
AvatarFallback.displayName = "AvatarFallback";

const avatarBadgeVariants = cva(
  "absolute end-0 bottom-0 z-10 inline-flex select-none items-center justify-center rounded-full ring-2 ring-background group-data-[size=default]/avatar:size-2.5 group-data-[size=lg]/avatar:size-3 group-data-[size=sm]/avatar:size-2 [&>svg]:pointer-events-none [&>svg]:size-2 [&>svg]:shrink-0 group-data-[size=sm]/avatar:[&>svg]:hidden",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        secondary: "bg-muted-foreground text-background",
        destructive: "bg-destructive text-destructive-foreground",
        success: "bg-emerald-500 text-background",
        warning: "bg-amber-500 text-background",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface AvatarBadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof avatarBadgeVariants> {}

/**
 * A status dot on the corner of an `Avatar`. May hold a tiny icon.
 *
 * Decorative by default (`aria-hidden`), for when the status is also written
 * next to the avatar. When the dot is the only place the status appears, pass
 * an `aria-label` such as "Online": the badge is then exposed as an image with
 * that name. Color alone never carries the meaning.
 */
const AvatarBadge = React.forwardRef<HTMLSpanElement, AvatarBadgeProps>(
  ({ className, variant, ...props }, ref) => {
    const labelled = props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined;
    return (
      <span
        ref={ref}
        data-slot="avatar-badge"
        role={labelled ? "img" : undefined}
        aria-hidden={labelled ? undefined : true}
        className={cn(avatarBadgeVariants({ variant }), className)}
        {...props}
      />
    );
  }
);
AvatarBadge.displayName = "AvatarBadge";

const avatarGroupCountSizes: Record<AvatarSize, string> = {
  sm: "h-6 min-w-6 px-1 text-xs",
  default: "h-8 min-w-8 px-1.5 text-xs",
  lg: "h-10 min-w-10 px-2 text-sm",
};

/**
 * The counter at the end of an `AvatarGroup`, sized like the avatars beside
 * it. `AvatarGroup` renders one for you when `max` hides some avatars; use it
 * directly to show your own content, such as a total fetched from the server.
 */
const AvatarGroupCount = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ className, ...props }, ref) => {
    const size = React.useContext(AvatarGroupContext)?.size ?? "default";
    return (
      <span
        ref={ref}
        data-slot="avatar-group-count"
        data-size={size}
        className={cn(
          "relative flex shrink-0 select-none items-center justify-center rounded-full bg-muted font-medium text-muted-foreground tabular-nums ring-2 ring-background",
          avatarGroupCountSizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
AvatarGroupCount.displayName = "AvatarGroupCount";

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Size of every avatar in the group (an avatar can still set its own). */
  size?: AvatarSize;
  /** Show at most this many avatars and collapse the rest into a "+N" counter. */
  max?: number;
  /** How many people there are in total, when you only render the first few. */
  total?: number;
}

/**
 * An overlapping stack of avatars, each ringed in the background color.
 *
 * Exposed as a `group`: give it an `aria-label` ("Project members") so the
 * stack is announced as one thing. With `max`, avatars beyond the limit are
 * replaced by a "+N" counter that reads as "N more". The avatars must be
 * direct children. On a surface other than the page background, match the
 * ring to it, e.g. `*:ring-card`.
 */
const AvatarGroup = React.forwardRef<HTMLDivElement, AvatarGroupProps>(
  ({ className, children, size, max, total, ...props }, ref) => {
    const avatars = React.Children.toArray(children);
    const visible = max === undefined ? avatars : avatars.slice(0, Math.max(0, Math.floor(max)));
    const hidden = Math.max(total ?? 0, avatars.length) - visible.length;
    const context = React.useMemo(() => ({ size }), [size]);

    return (
      <AvatarGroupContext.Provider value={context}>
        <div
          ref={ref}
          role="group"
          data-slot="avatar-group"
          className={cn(
            "-space-x-2 flex items-center *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background",
            className
          )}
          {...props}
        >
          {visible}
          {hidden > 0 ? (
            <AvatarGroupCount>
              <span aria-hidden="true">+{hidden}</span>
              <span className="sr-only">{hidden} more</span>
            </AvatarGroupCount>
          ) : null}
        </div>
      </AvatarGroupContext.Provider>
    );
  }
);
AvatarGroup.displayName = "AvatarGroup";

export {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
  avatarBadgeVariants,
  avatarVariants,
};
