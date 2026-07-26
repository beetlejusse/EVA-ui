/**
 * Theme presets for /themes. Each preset overrides the accent-related tokens
 * for both light and dark. The picker writes these onto the document element
 * live and serializes them into a copyable CSS block.
 */

export interface ThemeTokens {
  primary: string;
  "primary-foreground": string;
  ring: string;
}

export interface ThemePreset {
  id: string;
  label: string;
  /** Swatch shown in the picker (the light primary). */
  swatch: string;
  light: ThemeTokens;
  dark: ThemeTokens;
}

export const themePresets: ThemePreset[] = [
  {
    id: "violet",
    label: "Violet",
    swatch: "oklch(0.55 0.24 292)",
    light: {
      primary: "oklch(0.55 0.24 292)",
      "primary-foreground": "oklch(0.98 0 0)",
      ring: "oklch(0.55 0.24 292)",
    },
    dark: {
      primary: "oklch(0.72 0.18 292)",
      "primary-foreground": "oklch(0.16 0.02 292)",
      ring: "oklch(0.72 0.18 292)",
    },
  },
  {
    id: "neutral",
    label: "Neutral",
    swatch: "oklch(0.205 0 0)",
    light: {
      primary: "oklch(0.205 0 0)",
      "primary-foreground": "oklch(0.985 0 0)",
      ring: "oklch(0.708 0 0)",
    },
    dark: {
      primary: "oklch(0.922 0 0)",
      "primary-foreground": "oklch(0.205 0 0)",
      ring: "oklch(0.556 0 0)",
    },
  },
  {
    id: "blue",
    label: "Blue",
    swatch: "oklch(0.55 0.2 255)",
    light: {
      primary: "oklch(0.55 0.2 255)",
      "primary-foreground": "oklch(0.98 0 0)",
      ring: "oklch(0.55 0.2 255)",
    },
    dark: {
      primary: "oklch(0.7 0.16 255)",
      "primary-foreground": "oklch(0.16 0.03 255)",
      ring: "oklch(0.7 0.16 255)",
    },
  },
  {
    id: "emerald",
    label: "Emerald",
    swatch: "oklch(0.6 0.15 160)",
    light: {
      primary: "oklch(0.6 0.15 160)",
      "primary-foreground": "oklch(0.98 0 0)",
      ring: "oklch(0.6 0.15 160)",
    },
    dark: {
      primary: "oklch(0.72 0.14 160)",
      "primary-foreground": "oklch(0.16 0.03 160)",
      ring: "oklch(0.72 0.14 160)",
    },
  },
  {
    id: "amber",
    label: "Amber",
    swatch: "oklch(0.72 0.16 70)",
    light: {
      primary: "oklch(0.72 0.16 70)",
      "primary-foreground": "oklch(0.2 0.02 70)",
      ring: "oklch(0.72 0.16 70)",
    },
    dark: {
      primary: "oklch(0.78 0.15 70)",
      "primary-foreground": "oklch(0.2 0.02 70)",
      ring: "oklch(0.78 0.15 70)",
    },
  },
  {
    id: "rose",
    label: "Rose",
    swatch: "oklch(0.6 0.22 15)",
    light: {
      primary: "oklch(0.6 0.22 15)",
      "primary-foreground": "oklch(0.98 0 0)",
      ring: "oklch(0.6 0.22 15)",
    },
    dark: {
      primary: "oklch(0.7 0.19 15)",
      "primary-foreground": "oklch(0.16 0.03 15)",
      ring: "oklch(0.7 0.19 15)",
    },
  },
];

export const radiusOptions = ["0", "0.3rem", "0.5rem", "0.75rem", "0.85rem", "1rem"] as const;
export type RadiusOption = (typeof radiusOptions)[number];

export function serializeTheme(preset: ThemePreset, radius: string): string {
  const lightLines = Object.entries(preset.light)
    .map(([k, v]) => `    --${k}: ${v};`)
    .join("\n");
  const darkLines = Object.entries(preset.dark)
    .map(([k, v]) => `    --${k}: ${v};`)
    .join("\n");
  return `:root {
    --radius: ${radius};
${lightLines}
}

.dark {
${darkLines}
}`;
}
