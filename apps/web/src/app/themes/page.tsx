import type { Metadata } from "next";

import { ThemeCustomizer } from "@/components/theme-customizer";

export const metadata: Metadata = {
  title: "Themes",
  description:
    "Pick an accent and radius, preview it live across real components, and copy a ready-to-paste CSS block.",
};

export default function ThemesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <header className="max-w-2xl">
        <span className="mb-4 inline-flex items-center gap-3 font-medium text-brand text-xs uppercase tracking-[0.28em]">
          <span className="h-px w-8 bg-brand" />
          Theme studio
        </span>
        <h1 className="font-bold font-display text-4xl tracking-[-0.03em] sm:text-5xl">Themes</h1>
        <p className="mt-4 text-base text-muted-foreground sm:text-lg">
          Pick an accent and radius — every change applies live across the components on the right
          and the whole site. When it looks right, copy the CSS into your project.
        </p>
      </header>
      <div className="mt-10">
        <ThemeCustomizer />
      </div>
    </div>
  );
}
