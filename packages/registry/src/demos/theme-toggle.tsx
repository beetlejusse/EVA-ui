"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";

import type { DemoMap } from "./types";

type Theme = "light" | "dark";

/** A piece of page with its own theme, so a demo never flips the whole site. */
function Surface({
  theme,
  className,
  children,
}: {
  theme: Theme;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        theme,
        "w-full overflow-hidden rounded-xl border bg-background text-foreground shadow-sm",
        className
      )}
    >
      {children}
    </div>
  );
}

const tint = (share: number) => `color-mix(in oklab, var(--primary) ${share}%, var(--background))`;

/** Hills under a sun, or under a moon with a few stars. */
function Horizon({ theme }: { theme: Theme }) {
  const night = theme === "dark";
  return (
    <svg viewBox="0 0 448 176" aria-hidden="true" className="block w-full">
      <path d="M0 0h448v176H0z" style={{ fill: tint(night ? 10 : 8) }} />
      {night ? (
        <g style={{ fill: "var(--foreground)" }} opacity="0.7">
          <circle cx="64" cy="38" r="1.2" />
          <circle cx="132" cy="64" r="0.9" />
          <circle cx="196" cy="26" r="1.4" />
          <circle cx="262" cy="52" r="0.9" />
          <circle cx="398" cy="30" r="1.2" />
        </g>
      ) : null}
      <circle cx="322" cy="78" r="46" style={{ fill: tint(night ? 16 : 14) }} />
      <circle cx="322" cy="78" r="26" style={{ fill: tint(night ? 92 : 70) }} />
      <path
        d="M0 122c52-30 96-34 150-12s92 14 138-6 98-26 160 4v68H0z"
        style={{ fill: tint(night ? 20 : 22) }}
      />
      <path
        d="M0 146c60-22 124-16 178-2s104 10 150-4 78-14 120-2v38H0z"
        style={{ fill: tint(night ? 32 : 38) }}
      />
    </svg>
  );
}

function ThemeToggleDemo() {
  const [theme, setTheme] = React.useState<Theme>("dark");
  return (
    <Surface theme={theme} className="max-w-md">
      <div className="flex items-center justify-between border-b py-2 ps-5 pe-2">
        <p className="font-medium text-sm">Harbor log</p>
        <ThemeToggle theme={theme} onThemeChange={setTheme} />
      </div>
      <Horizon theme={theme} />
      <div className="p-5">
        <p className="text-muted-foreground text-xs tabular-nums">
          {theme === "dark" ? "21:40, Reine" : "09:15, Reine"}
        </p>
        <h3 className="mt-1.5 font-display font-semibold text-2xl tracking-tight">
          {theme === "dark" ? "Low water after dark" : "First light on the water"}
        </h3>
        <p className="mt-1.5 text-muted-foreground text-sm">
          {theme === "dark"
            ? "The fleet is in. Next high tide at 02:18, with a light wind from the west."
            : "Two boats out since six. High tide at 13:52, with clear skies until noon."}
        </p>
      </div>
    </Surface>
  );
}

function ThemeToggleNextThemesDemo() {
  const [theme, setTheme] = React.useState<Theme>("light");
  return (
    <Surface theme={theme} className="max-w-xl">
      <div className="flex items-center gap-6 py-2.5 ps-5 pe-2.5">
        <p className="font-semibold text-sm tracking-tight">evaui</p>
        <nav
          aria-label="Example"
          className="flex gap-4 text-muted-foreground text-sm max-sm:hidden"
        >
          <span className="text-foreground">Docs</span>
          <span>Components</span>
          <span>Changelog</span>
        </nav>
        <div className="ms-auto flex items-center gap-1.5">
          <ThemeToggle theme={theme} onThemeChange={setTheme} size="sm" />
          <Button size="sm">Get started</Button>
        </div>
      </div>
    </Surface>
  );
}

function ThemeToggleSizesDemo() {
  const [theme, setTheme] = React.useState<Theme>("dark");
  return (
    <Surface theme={theme} className="max-w-xs">
      <div className="flex items-center justify-center gap-4 p-8">
        <ThemeToggle theme={theme} onThemeChange={setTheme} size="sm" variant="outline" />
        <ThemeToggle theme={theme} onThemeChange={setTheme} variant="secondary" />
        <ThemeToggle
          theme={theme}
          onThemeChange={setTheme}
          size="lg"
          variant="default"
          className="rounded-full"
        />
      </div>
    </Surface>
  );
}

const demos: DemoMap = {
  "theme-toggle": ThemeToggleDemo,
  "theme-toggle-next-themes": ThemeToggleNextThemesDemo,
  "theme-toggle-sizes": ThemeToggleSizesDemo,
};

export default demos;
