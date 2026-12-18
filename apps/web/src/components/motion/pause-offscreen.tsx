"use client";

import type { ComponentPropsWithoutRef } from "react";

import { usePauseOffscreen } from "@/hooks/use-pause-offscreen";

/**
 * A `<div>` that pauses the CSS animations inside it while it is scrolled out
 * of view. A drop-in wrapper for server components; client components can
 * call `usePauseOffscreen` on an element they already render.
 */
export function PauseOffscreen(props: ComponentPropsWithoutRef<"div">) {
  const ref = usePauseOffscreen<HTMLDivElement>();
  return <div ref={ref} {...props} />;
}
