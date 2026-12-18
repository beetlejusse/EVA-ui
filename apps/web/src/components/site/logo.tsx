import { cn } from "@/lib/utils";

/**
 * Pure typographic wordmark — `Eva` in the display face with `UI` in the brand
 * accent. No icon; the type carries the identity.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "font-display text-lg font-extrabold tracking-tight text-foreground",
        className
      )}
    >
      Eva<span className="text-brand">UI</span>
    </span>
  );
}
