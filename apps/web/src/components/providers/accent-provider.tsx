"use client";

import { useTheme } from "next-themes";
import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { type ThemePreset, themePresets } from "@/lib/themes";

const STORAGE_KEY = "evaui-accent";
const ACCENT_TOKENS = ["primary", "primary-foreground", "ring"] as const;

interface AccentContextValue {
  /** Currently active accent preset id. */
  accentId: string;
  accent: ThemePreset;
  presets: ThemePreset[];
  setAccent: (id: string) => void;
}

const AccentContext = createContext<AccentContextValue | null>(null);

function applyAccent(preset: ThemePreset, isDark: boolean) {
  const tokens = isDark ? preset.dark : preset.light;
  const root = document.documentElement;
  for (const token of ACCENT_TOKENS) {
    root.style.setProperty(`--${token}`, tokens[token]);
  }
}

/**
 * Global accent controller. Persists the user's chosen accent to localStorage
 * and writes `--primary` / `--primary-foreground` / `--ring` onto the document
 * root for the active light/dark mode. Because every brand-tinted surface —
 * buttons, the hero, the landing gradient bars — reads these variables, one
 * change retints the whole site. Lives inside next-themes so it can react to
 * light/dark switches.
 */
export function AccentProvider({ children }: { children: ReactNode }) {
  const { resolvedTheme } = useTheme();
  const [accentId, setAccentId] = useState<string>(themePresets[0]?.id ?? "violet");
  const [hydrated, setHydrated] = useState(false);

  // Load the persisted choice once on mount.
  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && themePresets.some((p) => p.id === saved)) {
      setAccentId(saved);
    }
    setHydrated(true);

    // Follow changes made in other tabs, and in the page that embeds this one
    // as a preview frame (storage events reach every other same-origin page).
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && themePresets.some((p) => p.id === event.newValue)) {
        setAccentId(event.newValue as string);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const accent = useMemo(
    () => themePresets.find((p) => p.id === accentId) ?? themePresets[0]!,
    [accentId]
  );

  // Apply whenever the accent or the resolved light/dark mode changes.
  useEffect(() => {
    if (!hydrated) return;
    applyAccent(accent, resolvedTheme === "dark");
  }, [accent, resolvedTheme, hydrated]);

  const setAccent = useCallback((id: string) => {
    setAccentId(id);
    window.localStorage.setItem(STORAGE_KEY, id);
  }, []);

  const value = useMemo<AccentContextValue>(
    () => ({ accentId, accent, presets: themePresets, setAccent }),
    [accentId, accent, setAccent]
  );

  return <AccentContext.Provider value={value}>{children}</AccentContext.Provider>;
}

export function useAccent(): AccentContextValue {
  const ctx = useContext(AccentContext);
  if (!ctx) throw new Error("useAccent must be used within an AccentProvider");
  return ctx;
}
