"use client";

import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";

import { AccentProvider } from "@/components/providers/accent-provider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
      <AccentProvider>{children}</AccentProvider>
    </ThemeProvider>
  );
}
