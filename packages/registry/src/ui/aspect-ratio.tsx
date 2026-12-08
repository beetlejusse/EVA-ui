"use client";

import * as AspectRatioPrimitive from "@radix-ui/react-aspect-ratio";
import * as React from "react";

export type AspectRatioProps = React.ComponentPropsWithoutRef<typeof AspectRatioPrimitive.Root>;

/**
 * Holds its content at a fixed width-to-height ratio, built on Radix
 * AspectRatio.
 *
 * It fills the width of its parent and derives the height from `ratio`, so
 * images, videos, and embeds reserve their space before they load and the
 * page does not shift. The content is stretched over the box: give an image
 * `size-full object-cover`. Purely a layout box, with no role of its own.
 */
const AspectRatio = React.forwardRef<
  React.ComponentRef<typeof AspectRatioPrimitive.Root>,
  AspectRatioProps
>((props, ref) => <AspectRatioPrimitive.Root ref={ref} data-slot="aspect-ratio" {...props} />);
AspectRatio.displayName = "AspectRatio";

export { AspectRatio };
