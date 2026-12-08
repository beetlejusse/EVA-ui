import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge Tailwind class names, resolving conflicts (later wins) and dropping
 * falsy values. The one helper every evaui component depends on.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
