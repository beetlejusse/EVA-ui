import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";

import { DocsFooter } from "@/components/docs/docs-footer";
import { DocsHeader } from "@/components/docs/docs-header";
import { DocsPager } from "@/components/docs/docs-pager";
import { DocsSidebar } from "@/components/docs/docs-sidebar";
import { Providers } from "@/components/providers";
import { getDocsNav, getFlatDocsNav } from "@/config/docs";
import { siteConfig } from "@/config/site";

import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space",
  display: "swap",
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} Documentation`,
    template: `%s · ${siteConfig.name} Docs`,
  },
  description: siteConfig.description,
  icons: {
    icon: [
      { url: "/icon-light.png", type: "image/png", media: "(prefers-color-scheme: light)" },
      { url: "/icon-dark.png", type: "image/png", media: "(prefers-color-scheme: dark)" },
    ],
    apple: "/icon-light.png",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    title: `${siteConfig.name} Documentation`,
    description: siteConfig.description,
    siteName: siteConfig.shortName,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: `${siteConfig.name} Documentation`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} Documentation`,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
    site: "@vishaaltwts",
    creator: "@vishaaltwts",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "oklch(0.99 0.002 292)" },
    { media: "(prefers-color-scheme: dark)", color: "oklch(0.09 0.006 292)" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function DocsRootLayout({ children }: { children: ReactNode }) {
  const sections = getDocsNav();
  const flat = getFlatDocsNav();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-dvh bg-background font-sans text-foreground">
        <Providers>
          <DocsHeader />
          <main className="mx-auto min-h-dvh max-w-6xl px-4 pt-16 sm:px-6">
            <div className="grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-14">
              <aside className="hidden lg:block">
                <div className="sticky top-24 max-h-[calc(100dvh-8rem)] overflow-y-auto py-6 pr-2">
                  <DocsSidebar sections={sections} />
                </div>
              </aside>
              <div className="min-w-0 py-6">
                <article className="mx-auto max-w-3xl">
                  {children}
                  <DocsPager items={flat} />
                </article>
              </div>
            </div>
          </main>
          <DocsFooter />
        </Providers>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
