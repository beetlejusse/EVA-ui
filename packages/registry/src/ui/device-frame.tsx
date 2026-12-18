import * as React from "react";

import { cn } from "@/lib/utils";

export interface BrowserFrameProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Address shown in the toolbar. Plain text, not a link. */
  url?: string;
  /** Show the window buttons and the navigation arrows. */
  controls?: boolean;
}

export interface PhoneFrameProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Let the content run under the status bar and the home indicator, as full-screen images do. */
  bleed?: boolean;
}

/**
 * A neutral browser window around a screenshot or a live interface.
 *
 * The children are the page. The toolbar is drawn from theme tokens, so it
 * follows light and dark, and it is hidden from assistive tech: only the page
 * is read. Works in server components.
 */
const BrowserFrame = React.forwardRef<HTMLDivElement, BrowserFrameProps>(
  ({ className, children, url, controls = true, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="browser-frame"
      className={cn(
        "@container isolate w-full overflow-hidden rounded-xl border bg-background text-foreground shadow-xl",
        className
      )}
      {...props}
    >
      <div
        aria-hidden="true"
        data-slot="browser-frame-toolbar"
        className="grid h-10 select-none grid-cols-[1fr_minmax(0,20rem)_1fr] items-center gap-3 border-b bg-muted/70 px-3.5"
      >
        <span className="flex items-center gap-4">
          {controls ? (
            <>
              <span className="flex gap-1.5 *:size-2.5 *:rounded-full *:bg-foreground/15">
                <span />
                <span />
                <span />
              </span>
              <svg
                aria-hidden="true"
                viewBox="0 0 40 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="@xl:block hidden h-4 text-muted-foreground rtl:-scale-x-100"
              >
                <path d="M9 4 5 8l4 4" />
                <path d="m31 4 4 4-4 4" opacity="0.4" />
              </svg>
            </>
          ) : null}
        </span>
        {url ? (
          <span className="flex h-6 min-w-0 items-center justify-center gap-1.5 rounded-md bg-background px-3 text-muted-foreground text-xs shadow-xs ring-1 ring-foreground/5">
            <svg
              aria-hidden="true"
              viewBox="0 0 12 12"
              fill="currentColor"
              className="size-2.5 shrink-0 opacity-70"
            >
              <path d="M3.5 5V3.5a2.5 2.5 0 0 1 5 0V5H9a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h.5Zm1.2 0h2.6V3.5a1.3 1.3 0 0 0-2.6 0V5Z" />
            </svg>
            <span dir="ltr" className="truncate">
              {url}
            </span>
          </span>
        ) : null}
      </div>
      <div data-slot="browser-frame-page" className="relative">
        {children}
      </div>
    </div>
  )
);
BrowserFrame.displayName = "BrowserFrame";

/**
 * A neutral phone around a screenshot or a live interface.
 *
 * Every measure follows the width of the frame, so set only that (`w-64`,
 * `max-w-xs`); inside, `cqi` units are a hundredth of it. The children fill
 * the screen between the status bar and the home indicator, or all of it with
 * `bleed`. The status bar takes the text color of the frame: add `text-white`
 * over a dark image. The chrome is hidden from assistive tech, and the clock
 * always shows 9:41. Works in server components.
 */
const PhoneFrame = React.forwardRef<HTMLDivElement, PhoneFrameProps>(
  ({ className, children, bleed = false, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="phone-frame"
      className={cn("@container w-full max-w-xs text-foreground", className)}
      {...props}
    >
      <div className="relative aspect-[9/19.3] rounded-[16.6cqi] bg-[color-mix(in_oklab,var(--foreground)_72%,var(--background))] p-[0.9cqi] shadow-2xl dark:bg-[color-mix(in_oklab,var(--foreground)_30%,var(--background))]">
        {/* Side buttons, half hidden behind the frame. */}
        <span
          aria-hidden="true"
          className="*:-z-10 absolute inset-0 isolate *:absolute *:bg-inherit"
        >
          <span className="-start-[0.8cqi] top-[19%] h-[4%] w-[2cqi] rounded-s-full" />
          <span className="-start-[0.8cqi] top-[26%] h-[8%] w-[2cqi] rounded-s-full" />
          <span className="-start-[0.8cqi] top-[36%] h-[8%] w-[2cqi] rounded-s-full" />
          <span className="-end-[0.8cqi] top-[29%] h-[12%] w-[2cqi] rounded-e-full" />
        </span>
        <div className="size-full rounded-[15.7cqi] bg-black p-[2.5cqi]">
          <div
            data-slot="phone-frame-screen"
            className="relative isolate flex size-full flex-col overflow-hidden rounded-[13.2cqi] bg-background"
          >
            <div
              aria-hidden="true"
              data-slot="phone-frame-status"
              className={cn(
                "z-10 flex h-[14cqi] w-full shrink-0 select-none items-center justify-between ps-[11cqi] pe-[7.5cqi] font-semibold text-[4.1cqi] leading-none tracking-tight",
                bleed && "pointer-events-none absolute top-0"
              )}
            >
              <span className="tabular-nums">9:41</span>
              <span className="flex items-center gap-[1.3cqi] *:h-[2.9cqi]">
                <svg aria-hidden="true" viewBox="0 0 18 12" fill="currentColor">
                  <rect y="8" width="3.2" height="4" rx="0.9" />
                  <rect x="4.9" y="5.6" width="3.2" height="6.4" rx="0.9" />
                  <rect x="9.8" y="3" width="3.2" height="9" rx="0.9" />
                  <rect x="14.7" width="3.2" height="12" rx="0.9" />
                </svg>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 17 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M1 4.3a10.8 10.8 0 0 1 15 0M3.7 7.2a7 7 0 0 1 9.6 0" />
                  <path
                    d="M8.5 11.8 6.2 9.4a3.3 3.3 0 0 1 4.6 0L8.5 11.8Z"
                    fill="currentColor"
                    stroke="none"
                  />
                </svg>
                <svg aria-hidden="true" viewBox="0 0 27 12" fill="currentColor">
                  <rect
                    x="0.5"
                    y="0.5"
                    width="22.5"
                    height="11"
                    rx="3.4"
                    fill="none"
                    stroke="currentColor"
                    opacity="0.4"
                  />
                  <rect x="2" y="2" width="19.5" height="8" rx="2" />
                  <path d="M24.4 4v4c.9-.3 1.5-1.1 1.5-2s-.6-1.7-1.5-2Z" opacity="0.5" />
                </svg>
              </span>
            </div>
            <span
              aria-hidden="true"
              data-slot="phone-frame-camera"
              className="-translate-x-1/2 absolute top-[2.7cqi] left-1/2 z-20 h-[8.6cqi] w-[29cqi] rounded-full bg-black"
            />
            <div
              data-slot="phone-frame-content"
              className={cn("relative min-h-0 flex-1", !bleed && "pb-[6cqi]")}
            >
              {children}
            </div>
            <span
              aria-hidden="true"
              data-slot="phone-frame-home"
              className="-translate-x-1/2 pointer-events-none absolute bottom-[1.9cqi] left-1/2 z-10 h-[1.2cqi] w-[32cqi] rounded-full bg-current"
            />
          </div>
        </div>
      </div>
    </div>
  )
);
PhoneFrame.displayName = "PhoneFrame";

export { BrowserFrame, PhoneFrame };
