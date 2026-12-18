"use client";

import * as React from "react";
import { flushSync } from "react-dom";

import { type ButtonProps, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Theme = "light" | "dark";

export interface ThemeToggleProps extends Omit<ButtonProps, "asChild" | "children" | "size"> {
  /**
   * The theme on screen, `"light"` or `"dark"`. It may be undefined until it
   * is known, as `resolvedTheme` from next-themes is during server rendering.
   */
  theme?: string;
  /** Called with the theme to switch to. With it, the toggle changes nothing by itself. */
  onThemeChange?: (theme: Theme) => void;
  /** Side of the square button: 32, 36, or 40 pixels. */
  size?: "sm" | "default" | "lg";
  /** Reveal the new theme as a circle growing from the button, or switch at once. */
  transition?: "circle" | "none";
  /** Accessible name while the dark theme is on. */
  lightLabel?: string;
  /** Accessible name while the light theme is on. */
  darkLabel?: string;
  /** Where the choice is remembered when there is no `onThemeChange`. */
  storageKey?: string;
}

/** Puts a theme on the page the way shadcn projects expect it: a class on `<html>`. */
function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
}

/** Shows whatever `update` changes as a circle that grows out of `origin`. */
function revealFrom(origin: Element, update: () => void) {
  const box = origin.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

  document
    .startViewTransition(update)
    .ready.then(() => {
      const timing = { duration: 650, easing: "cubic-bezier(0.45, 0, 0.15, 1)" };
      // Both snapshots stay opaque in place of the default cross-fade.
      const solid = { opacity: [1, 1], mixBlendMode: ["normal", "normal"] };
      const root = document.documentElement;
      root.animate(solid, { ...timing, pseudoElement: "::view-transition-old(root)" });
      root.animate(
        {
          ...solid,
          clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`],
        },
        { ...timing, pseudoElement: "::view-transition-new(root)" }
      );
    })
    // Skipped, by a second click for example. The theme has changed all the same.
    .catch(() => {});
}

const rays = [0, 45, 90, 135, 180, 225, 270, 315];

/**
 * A sun that turns into a moon. `--theme-dark` is 0 or 1 and places every part:
 * the rays fold in, the core grows, and a mask slides over to cut the crescent.
 */
function SunMoon({ className }: { className?: string }) {
  const mask = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const soft =
    "duration-500 ease-[linear(0,0.077,0.243,0.431,0.604,0.745,0.852,0.926,0.973,1.001,1.015,1.02,1.019,1.017,1.013,1.009,1.006,1.004,1)] motion-reduce:transition-none";

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={className}>
      <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <path fill="white" d="M0 0h24v24H0z" />
        <circle
          cx="12"
          cy="12"
          r="7.25"
          fill="black"
          className={cn("transition-[translate]", soft)}
          style={{
            translate:
              "calc(15px - var(--theme-dark) * 10px) calc(-15px + var(--theme-dark) * 10px)",
          }}
        />
      </mask>
      <g mask={`url(#${mask})`}>
        <circle
          cx="12"
          cy="12"
          r="4.5"
          fill="currentColor"
          className={cn("origin-center transition-[scale]", soft)}
          style={{ scale: "calc(1 + var(--theme-dark) * 0.95)" }}
        />
      </g>
      <g
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className="origin-center transition-[scale,rotate,opacity] ease-out motion-reduce:transition-opacity"
        style={{
          scale: "calc(1 - var(--theme-dark) * 0.6)",
          rotate: "calc(var(--theme-dark) * 45deg)",
          opacity: "calc(1 - var(--theme-dark))",
          // The rays leave first, quickly, and come back last.
          transitionDelay: "calc((1 - var(--theme-dark)) * 120ms)",
          transitionDuration: "calc(350ms - var(--theme-dark) * 170ms)",
        }}
      >
        {rays.map((angle) => (
          <path key={angle} d="M12 1.75v1.75" transform={`rotate(${angle} 12 12)`} />
        ))}
      </g>
    </svg>
  );
}

/**
 * A button that switches between the light and the dark theme.
 *
 * With next-themes, pass `theme={resolvedTheme}` and `onThemeChange={setTheme}`.
 * On its own it toggles the `dark` class on `<html>` and remembers the choice
 * in `localStorage`; to avoid a flash on load, also set the class in a small
 * script before the page paints.
 *
 * The icon and the accessible name follow the `dark` class through CSS until
 * `theme` is known, so both are right before hydration and nothing mismatches.
 * The new theme is revealed as a circle where the View Transitions API exists,
 * and at once elsewhere and under reduced motion.
 */
const ThemeToggle = React.forwardRef<HTMLButtonElement, ThemeToggleProps>(
  (
    {
      className,
      style,
      theme,
      onThemeChange,
      size = "default",
      transition = "circle",
      lightLabel = "Switch to the light theme",
      darkLabel = "Switch to the dark theme",
      storageKey = "theme",
      variant = "ghost",
      type = "button",
      onClick,
      ...props
    },
    ref
  ) => {
    const standalone = onThemeChange === undefined;

    React.useEffect(() => {
      if (!standalone) return;
      const restore = () => {
        try {
          const saved = localStorage.getItem(storageKey);
          if (saved === "light" || saved === "dark") applyTheme(saved);
        } catch {
          // Storage is blocked: the page keeps the theme it came with.
        }
      };
      // Another tab may change it too.
      const onStorage = (event: StorageEvent) => {
        if (event.key === storageKey) restore();
      };
      restore();
      window.addEventListener("storage", onStorage);
      return () => window.removeEventListener("storage", onStorage);
    }, [standalone, storageKey]);

    const toggle = (event: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (event.defaultPrevented) return;
      const button = event.currentTarget;
      const dark = theme === undefined ? button.closest(".dark") !== null : theme === "dark";
      const next = dark ? "light" : "dark";

      const change = () => {
        if (onThemeChange) {
          // The page has to be in its new state when the snapshot is taken.
          flushSync(() => onThemeChange(next));
          return;
        }
        applyTheme(next);
        try {
          localStorage.setItem(storageKey, next);
        } catch {
          // Storage is blocked: the choice lasts until the page is left.
        }
      };

      const still =
        transition === "none" ||
        !("startViewTransition" in document) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (still) change();
      else revealFrom(button, change);
    };

    return (
      <button
        ref={ref}
        type={type}
        data-slot="theme-toggle"
        data-theme={theme}
        className={cn(
          buttonVariants({ variant, size: "icon" }),
          size === "sm" && "size-8",
          size === "lg" && "size-10",
          "[--theme-dark:0] dark:[--theme-dark:1]",
          className
        )}
        style={
          theme === undefined
            ? style
            : ({ "--theme-dark": theme === "dark" ? 1 : 0, ...style } as React.CSSProperties)
        }
        onClick={toggle}
        {...props}
      >
        <SunMoon className={size === "sm" ? "size-4" : size === "lg" ? "size-5" : "size-4.5"} />
        {theme === undefined ? (
          <>
            <span className="sr-only dark:hidden">{darkLabel}</span>
            <span className="sr-only hidden dark:block">{lightLabel}</span>
          </>
        ) : (
          <span className="sr-only">{theme === "dark" ? lightLabel : darkLabel}</span>
        )}
      </button>
    );
  }
);
ThemeToggle.displayName = "ThemeToggle";

export { ThemeToggle };
