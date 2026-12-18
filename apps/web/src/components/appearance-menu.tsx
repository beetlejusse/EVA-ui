"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { motion } from "motion/react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

import { Check, Monitor, Moon, Sun } from "@/components/icons";
import { useAccent } from "@/components/providers/accent-provider";
import { cn } from "@/lib/utils";

const modes = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "Auto", icon: Monitor },
] as const;

/**
 * Appearance control — one navbar pill (current mode glyph + accent dot) that
 * opens a designed panel: a segmented Light/Dark/Auto switch with a sliding
 * thumb, and a named accent-swatch grid. Replaces the separate floating theme
 * toggle and accent dock; lives in the nav, not pinned to a screen corner.
 */
export function AppearanceMenu({ className }: { className?: string }) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { presets, accentId, accent, setAccent } = useAccent();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === "dark";
  const ModeIcon = isDark ? Moon : Sun;
  const current = mounted ? (theme ?? "system") : "system";

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label="Appearance settings"
          className={cn(
            "grid size-10 place-items-center rounded-full border border-border bg-card/70 text-foreground backdrop-blur-md transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
            className
          )}
        >
          <ModeIcon className="size-[1.15rem]" />
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={12}
          className="glass-strong z-50 w-64 rounded-2xl p-4 text-popover-foreground shadow-xl data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:slide-in-from-top-2"
        >
          <p className="mb-2 font-medium font-nav text-muted-foreground text-xs uppercase tracking-[0.18em]">
            Theme
          </p>
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-muted/60 p-1">
            {modes.map((mode) => {
              const Icon = mode.icon;
              const active = current === mode.value;
              return (
                <DropdownMenu.Item
                  key={mode.value}
                  onSelect={(e) => {
                    e.preventDefault();
                    setTheme(mode.value);
                  }}
                  className={cn(
                    "relative flex cursor-pointer flex-col items-center gap-1 rounded-lg px-2 py-2 text-xs outline-none transition-colors",
                    active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="appearance-mode-thumb"
                      aria-hidden
                      className="absolute inset-0 rounded-lg border border-border bg-background shadow-sm"
                      transition={{ type: "spring", stiffness: 520, damping: 38 }}
                    />
                  ) : null}
                  <Icon className="relative z-10 size-4" />
                  <span className="relative z-10 font-medium">{mode.label}</span>
                </DropdownMenu.Item>
              );
            })}
          </div>

          <p className="mt-4 mb-2 font-medium font-nav text-muted-foreground text-xs uppercase tracking-[0.18em]">
            Accent
          </p>
          <div className="grid grid-cols-6 gap-1.5">
            {presets.map((preset) => {
              const active = preset.id === accentId;
              return (
                <DropdownMenu.Item
                  key={preset.id}
                  title={preset.label}
                  aria-label={`Accent: ${preset.label}`}
                  onSelect={(e) => {
                    e.preventDefault();
                    setAccent(preset.id);
                  }}
                  className={cn(
                    "grid aspect-square cursor-pointer place-items-center rounded-lg outline-none transition-transform duration-150 ease-out hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring",
                    active && "ring-2 ring-foreground/70"
                  )}
                  style={{ backgroundColor: preset.swatch }}
                >
                  {active ? <Check className="size-3.5 text-white" /> : null}
                </DropdownMenu.Item>
              );
            })}
          </div>
          <p className="mt-3 text-muted-foreground text-xs">
            Accent <span className="font-medium text-foreground">{accent.label}</span> · applies
            across the whole site.
          </p>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
